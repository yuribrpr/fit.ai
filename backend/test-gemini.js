const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI('AIzaSyBwXjsofWJKqviukKwHdQJgSMDO9ioGP0o');

async function testModel(modelName) {
  try {
    const model = genAI.getGenerativeModel({ model: modelName });
    const result = await model.generateContent("hello");
    console.log(`Success with: ${modelName}`);
  } catch (e) {
    console.error(`Failed with: ${modelName} - ${e.status}`);
  }
}

async function runAll() {
  await testModel("gemini-1.5-flash");
  await testModel("gemini-1.5-flash-latest");
  await testModel("gemini-pro");
  await testModel("gemini-1.5-pro");
}
runAll();
