package backend.Controller;

import backend.model.FeedbackForm;
import backend.service.FeedbackFormService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/forms")
@CrossOrigin(origins = "http://localhost:5173")
public class FeedbackFormController {

    private final FeedbackFormService feedbackFormService;

    public FeedbackFormController(FeedbackFormService feedbackFormService) {
        this.feedbackFormService = feedbackFormService;
    }

    @PostMapping
    public ResponseEntity<FeedbackForm> createForm(
            @RequestBody FeedbackForm feedbackForm) {

        FeedbackForm savedForm = feedbackFormService.createForm(feedbackForm);

        return ResponseEntity.ok(savedForm);
    }

    @GetMapping
    public ResponseEntity<List<FeedbackForm>> getAllForms() {

        List<FeedbackForm> forms = feedbackFormService.getAllForms();

        return ResponseEntity.ok(forms);
    }

    @PutMapping("/{id}")
    public ResponseEntity<FeedbackForm> updateForm(
            @PathVariable Long id,
            @RequestBody FeedbackForm feedbackForm) {

        FeedbackForm updatedForm = feedbackFormService.updateForm(id, feedbackForm);

        return ResponseEntity.ok(updatedForm);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteForm(@PathVariable Long id) {

        feedbackFormService.deleteForm(id);

        return ResponseEntity.ok("Feedback form deleted successfully");
    }

}