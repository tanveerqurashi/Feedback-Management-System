package backend.service;

import backend.exception.QuestionNotFoundException;
import backend.model.Question;
import backend.repository.QuestionRepository;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class QuestionService {

    private final QuestionRepository questionRepository;

    public QuestionService(QuestionRepository questionRepository) {
        this.questionRepository = questionRepository;
    }

    public Question createQuestion(Question question) {
        return questionRepository.save(question);
    }

    public List<Question> getQuestionsByFormId(Long formId) {
        return questionRepository.findByFormId(formId);
    }

    public Question updateQuestion(Long id, Question updatedQuestion) {

        Question existingQuestion = questionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Question not found"));

        existingQuestion.setFormId(updatedQuestion.getFormId());
        existingQuestion.setQuestionText(updatedQuestion.getQuestionText());
        existingQuestion.setQuestionType(updatedQuestion.getQuestionType());
        existingQuestion.setOptions(updatedQuestion.getOptions());
        existingQuestion.setQuestionOrder(updatedQuestion.getQuestionOrder());

        return questionRepository.save(existingQuestion);
    }

    public void deleteQuestion(Long id) {

        if (!questionRepository.existsById(id)) {
            throw new QuestionNotFoundException("Question not found");
        }

        try {
            questionRepository.deleteById(id);
        } catch (DataIntegrityViolationException e) {
            throw new RuntimeException(
                    "Cannot delete this question because answers already exist for it.");
        }
    }

    public Question updateQuestionStatus(Long id, String status) {

        Question question = questionRepository.findById(id)
                .orElseThrow(() -> new QuestionNotFoundException("Question not found"));

        if (!status.equals("ACTIVE") && !status.equals("INACTIVE")) {
            throw new IllegalArgumentException(
                    "Status must be ACTIVE or INACTIVE");
        }

        question.setStatus(status);

        return questionRepository.save(question);
    }

    public List<Question> getActiveQuestionsByFormId(Long formId) {

        return questionRepository.findByFormIdAndStatus(
                formId,
                "ACTIVE");
    }

}
