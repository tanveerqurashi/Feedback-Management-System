package backend.Controller;

import backend.model.Answer;
import backend.model.FeedbackResponse;
import backend.service.FeedbackResponseService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/responses")
@CrossOrigin(origins = "http://localhost:5173")
public class FeedbackResponseController {

    private final FeedbackResponseService feedbackResponseService;

    public FeedbackResponseController(
            FeedbackResponseService feedbackResponseService) {

        this.feedbackResponseService = feedbackResponseService;
    }

    @PostMapping
    public ResponseEntity<?> createResponse(
            @RequestBody FeedbackResponse response) {

        try {

            FeedbackResponse savedResponse =
                    feedbackResponseService.createResponse(response);

            return ResponseEntity.ok(savedResponse);

        } catch (IllegalStateException e) {

            return ResponseEntity
                    .status(409)
                    .body(e.getMessage());
        }
    }

    @PostMapping("/answer")
    public ResponseEntity<Answer> saveAnswer(
            @RequestBody Answer answer) {

        Answer savedAnswer =
                feedbackResponseService.saveAnswer(answer);

        return ResponseEntity.ok(savedAnswer);
    }

    @GetMapping("/form/{formId}")
    public ResponseEntity<List<FeedbackResponse>> getResponsesByFormId(
            @PathVariable Long formId) {

        List<FeedbackResponse> responses =
                feedbackResponseService.getResponsesByFormId(formId);

        return ResponseEntity.ok(responses);
    }

    @GetMapping("/{responseId}/answers")
    public ResponseEntity<List<Answer>> getAnswersByResponseId(
            @PathVariable Long responseId) {

        List<Answer> answers =
                feedbackResponseService.getAnswersByResponseId(responseId);

        return ResponseEntity.ok(answers);
    }
}