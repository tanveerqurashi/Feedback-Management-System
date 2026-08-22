package backend.service;

import backend.model.FeedbackForm;
import backend.repository.FeedbackFormRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class FeedbackFormService {

    private final FeedbackFormRepository feedbackFormRepository;

    public FeedbackFormService(FeedbackFormRepository feedbackFormRepository) {
        this.feedbackFormRepository = feedbackFormRepository;
    }

    public FeedbackForm createForm(FeedbackForm feedbackForm) {
        return feedbackFormRepository.save(feedbackForm);
    }

    public List<FeedbackForm> getAllForms() {
        return feedbackFormRepository.findAll();
    }

    public FeedbackForm updateForm(Long id, FeedbackForm updatedForm) {

        FeedbackForm existingForm = feedbackFormRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Feedback form not found"));

        existingForm.setTitle(updatedForm.getTitle());
        existingForm.setDescription(updatedForm.getDescription());
        existingForm.setStatus(updatedForm.getStatus());

        return feedbackFormRepository.save(existingForm);
    }

    public void deleteForm(Long id) {

        if (!feedbackFormRepository.existsById(id)) {
            throw new RuntimeException("Feedback form not found");
        }

        feedbackFormRepository.deleteById(id);
    }

}