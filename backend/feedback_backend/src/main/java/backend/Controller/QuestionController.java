package backend.Controller;

import backend.exception.QuestionNotFoundException;
import backend.model.Question;
import backend.service.QuestionService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/questions")
@CrossOrigin(origins = "http://localhost:5173")
public class QuestionController {

    private final QuestionService questionService;

    public QuestionController(QuestionService questionService) {
        this.questionService = questionService;
    }

    @PostMapping
    public ResponseEntity<Question> createQuestion(
            @RequestBody Question question) {

        Question savedQuestion = questionService.createQuestion(question);

        return ResponseEntity.ok(savedQuestion);
    }

    @GetMapping("/form/{formId}")
    public ResponseEntity<List<Question>> getQuestionsByFormId(
            @PathVariable Long formId) {

        List<Question> questions = questionService.getQuestionsByFormId(formId);

        return ResponseEntity.ok(questions);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Question> updateQuestion(
            @PathVariable Long id,
            @RequestBody Question question) {

        Question updatedQuestion = questionService.updateQuestion(id, question);

        return ResponseEntity.ok(updatedQuestion);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteQuestion(@PathVariable Long id) {

        try {

            questionService.deleteQuestion(id);

            return ResponseEntity.ok("Question deleted successfully");

        } catch (QuestionNotFoundException e) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());

        } catch (RuntimeException e) {

            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body(e.getMessage());
        }
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Question> updateQuestionStatus(
            @PathVariable Long id,
            @RequestParam String status) {

        Question updatedQuestion = questionService.updateQuestionStatus(id, status);

        return ResponseEntity.ok(updatedQuestion);
    }

    @GetMapping("/form/{formId}/active")
    public ResponseEntity<List<Question>> getActiveQuestions(
            @PathVariable Long formId) {

        return ResponseEntity.ok(
                questionService.getActiveQuestionsByFormId(formId));
    }

}