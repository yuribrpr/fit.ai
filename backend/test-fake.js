const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI('AIzaSyBwXfakeKey1234567890');
async function testModel() {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    await model.generateContent("hello");
  } catch (e) {
    console.error(e.status, e.message);
  }
}
testModel();
