package com.agrilearn.controller;

import com.agrilearn.entity.Exam;
import com.agrilearn.entity.ExamPaper;
import com.agrilearn.entity.User;
import com.agrilearn.exception.BadRequestException;
import com.agrilearn.exception.ResourceNotFoundException;
import com.agrilearn.repository.ExamPaperRepository;
import com.agrilearn.repository.ExamRepository;
import com.agrilearn.repository.UserRepository;
import com.agrilearn.security.JwtTokenProvider;
import com.agrilearn.security.UserPrincipal;
import com.agrilearn.service.MinioService;
import com.agrilearn.service.impl.PdfWatermarkServiceImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.net.URL;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping
@RequiredArgsConstructor
public class ExamPaperController {

    public record PaperResponse(Long id, Long examId, String title, Integer year, String fileName, Long fileSize) {}

    private final ExamPaperRepository paperRepository;
    private final ExamRepository examRepository;
    private final UserRepository userRepository;
    private final MinioService minioService;
    private final PdfWatermarkServiceImpl pdfWatermarkService;
    private final JwtTokenProvider jwtTokenProvider;

    @Value("${minio.bucket.documents}")
    private String documentsBucket;

    @GetMapping("/exams/{examId}/papers")
    public ResponseEntity<List<PaperResponse>> list(@PathVariable Long examId) {
        return ResponseEntity.ok(paperRepository.findByExamIdOrderByExamYearDescCreatedAtDesc(examId).stream()
                .map(this::toResponse).toList());
    }

    @PostMapping("/admin/exams/{examId}/papers")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PaperResponse> upload(
            @PathVariable Long examId,
            @RequestParam("file") MultipartFile file,
            @RequestParam("title") String title,
            @RequestParam(value = "year", required = false) Integer year) {

        if (file.isEmpty()) throw new BadRequestException("File is empty");
        if (title == null || title.isBlank()) throw new BadRequestException("Title is required");
        String name = file.getOriginalFilename();
        if (name == null || !name.toLowerCase().endsWith(".pdf")) throw new BadRequestException("Only PDF files are allowed");

        Exam exam = examRepository.findById(examId).orElseThrow(() -> new ResourceNotFoundException("Exam", examId));
        String key = minioService.uploadFile(file, documentsBucket, "papers/" + examId + "/" + UUID.randomUUID() + ".pdf");
        ExamPaper saved = paperRepository.save(ExamPaper.builder()
                .exam(exam).title(title.trim()).examYear(year)
                .fileUrl(key).fileName(name).fileSize(file.getSize()).build());
        return ResponseEntity.ok(toResponse(saved));
    }

    @DeleteMapping("/admin/papers/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        ExamPaper paper = paperRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Paper", id));
        minioService.deleteFile(documentsBucket, paper.getFileUrl());
        paperRepository.delete(paper);
        return ResponseEntity.noContent().build();
    }

    /** Streams the paper inline, watermarked with the viewer's identity. Auth via header or ?token=. */
    @GetMapping("/papers/{id}/view")
    public ResponseEntity<byte[]> view(
            @PathVariable Long id,
            @RequestParam(required = false) String token,
            @AuthenticationPrincipal UserPrincipal principal) {

        ExamPaper paper = paperRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Paper", id));

        String email = null;
        if (principal != null) {
            email = principal.getEmail();
        } else if (token != null && !token.isBlank()) {
            try {
                if (jwtTokenProvider.validateToken(token)) email = jwtTokenProvider.getUsernameFromToken(token);
            } catch (Exception ignored) {}
        }
        if (email == null) return ResponseEntity.status(401).build();

        User user = userRepository.findByEmail(email).orElse(null);
        String userName = user == null ? "" : ((user.getFirstName() == null ? "" : user.getFirstName()) + " "
                + (user.getLastName() == null ? "" : user.getLastName())).trim();

        try {
            String presigned = minioService.getPresignedUrl(documentsBucket, paper.getFileUrl(), 60);
            byte[] pdf;
            try (InputStream in = new URL(presigned).openStream()) {
                pdf = pdfWatermarkService.watermark(in, email, userName);
            }
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + (paper.getFileName() != null ? paper.getFileName() : "paper.pdf") + "\"")
                    .header(HttpHeaders.CACHE_CONTROL, "no-store, no-cache, must-revalidate")
                    .header("X-Content-Type-Options", "nosniff")
                    .contentType(MediaType.APPLICATION_PDF)
                    .body(pdf);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    private PaperResponse toResponse(ExamPaper p) {
        return new PaperResponse(p.getId(), p.getExam().getId(), p.getTitle(), p.getExamYear(), p.getFileName(), p.getFileSize());
    }
}
