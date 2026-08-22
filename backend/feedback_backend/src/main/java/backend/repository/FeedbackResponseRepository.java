package backend.repository;

import backend.model.FeedbackResponse;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FeedbackResponseRepository
        extends JpaRepository<FeedbackResponse, Long> {

    List<FeedbackResponse> findByFormId(Long formId);

    boolean existsByFormIdAndUserId(Long formId, Long userId);
}