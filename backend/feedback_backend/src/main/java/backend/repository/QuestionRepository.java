package backend.repository;

import backend.model.Question;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QuestionRepository extends JpaRepository<Question, Long> {

    List<Question> findByFormId(Long formId);
    List<Question> findByFormIdAndStatus(Long formId, String status);
}