package com.agrilearn.repository;

import com.agrilearn.entity.ExamPaper;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ExamPaperRepository extends JpaRepository<ExamPaper, Long> {
    List<ExamPaper> findByExamIdOrderByExamYearDescCreatedAtDesc(Long examId);
}
