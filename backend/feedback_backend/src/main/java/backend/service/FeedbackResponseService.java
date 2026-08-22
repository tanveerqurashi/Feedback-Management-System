package backend.service;

import backend.model.Answer;
import backend.model.FeedbackResponse;
import backend.repository.AnswerRepository;
import backend.repository.FeedbackResponseRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class FeedbackResponseService {

    private final FeedbackResponseRepository feedbackResponseRepository;
    private final AnswerRepository answerRepository;

    public FeedbackResponseService(
            FeedbackResponseRepository feedbackResponseRepository,
            AnswerRepository answerRepository) {

        this.feedbackResponseRepository = feedbackResponseRepository;
        this.answerRepository = answerRepository;
    }

    public FeedbackResponse createResponse(FeedbackResponse response) {

        // Check only for logged-in users
        if (!response.isAnonymous() && response.getUserId() != null) {

            boolean alreadySubmitted =
                    feedbackResponseRepository.existsByFormIdAndUserId(
                            response.getFormId(),
                            response.getUserId()
                    );

            if (alreadySubmitted) {
                throw new IllegalStateException(
                        "You have already submitted this feedback form."
                );
            }
        }

        return feedbackResponseRepository.save(response);
    }

    public Answer saveAnswer(Answer answer) {
        return answerRepository.save(answer);
    }

    public List<FeedbackResponse> getResponsesByFormId(Long formId) {
        return feedbackResponseRepository.findByFormId(formId);
    }

    public List<Answer> getAnswersByResponseId(Long responseId) {
        return answerRepository.findByResponseId(responseId);
    }
}