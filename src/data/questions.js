import QUESTIONS from './questions.json'

export default QUESTIONS
export const Q_BY_ID = Object.fromEntries(QUESTIONS.map((q) => [q.id, q]))
