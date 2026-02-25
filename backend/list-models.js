const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI('AIzaSyBwXjsofWJKqviukKwHdQJgSMDO9ioGP0o');

async function listModels() {
  try {
    // using api directly with fetch to list models since SDK might not have list
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models?key=AIzaSyBwXjsofWJKqviukKwHdQJgSMDO9ioGP0o');
    const data = await response.json();
    console.log(JSON.stringify(data.models.map(m => m.name), null, 2));
  } catch (e) {
    console.error(e);
  }
}
listModels();
