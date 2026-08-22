import API from "./api";

export const getQuestions = async (formId) => {
    const response = await API.get(`/questions/form/${formId}`);
    return response.data;
};