const loadingMessages = [
  "Crafting thoughtful questions...",
  "Researching interesting facts...",
  "Preparing challenging options...",
  "Almost ready with your quiz...",
  "Adding final touches...",
];

let loadingInterval;
let currentQuiz = null;

function addButtonPulse(button) {
  button.classList.add('button-pulse');
  setTimeout(() => {
    button.classList.remove('button-pulse');
  }, 300);
}

async function generateQuiz(event) {
  const button = event.target;
  addButtonPulse(button);
  const category = document.getElementById('category').value;
  const questionCount = document.getElementById('questionCount').value;
  const contextFile = document.getElementById('contextFile').files[0];
  
  if (!category) {
    showCategoryModal();
    return;
  }
  
  document.querySelector('.loading').style.display = 'block';
  document.getElementById('quizSection').style.display = 'none';
  document.getElementById('result').style.display = 'none';
  document.querySelector('.input-section').style.display = 'none';
  
  let messageIndex = 0;
  const loadingText = document.getElementById('loadingText');
  loadingText.textContent = contextFile && contextFile.type === 'application/pdf' ? 
    "Extracting text from PDF..." : loadingMessages[0];
  
  loadingInterval = setInterval(() => {
    if (!(contextFile && contextFile.type === 'application/pdf')) {
      loadingText.textContent = loadingMessages[messageIndex];
      messageIndex = (messageIndex + 1) % loadingMessages.length;
    }
  }, 2000);

  try {
    let fileContent = '';
    if (contextFile) {
      fileContent = await readFileContent(contextFile);
    }

    const response = await fetch('/generate-quiz', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        category: category,
        questionCount: questionCount,
        fileContent: fileContent
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to generate quiz');
    }

    currentQuiz = await response.json();
    displayQuiz(currentQuiz);
  } catch (error) {
    console.error('Error:', error);
    alert('Failed to generate quiz. Please try again.');
  } finally {
    clearInterval(loadingInterval);
    document.querySelector('.loading').style.display = 'none';
  }
}

function readFileContent(file) {
  return new Promise((resolve, reject) => {
    if (file.type === 'application/pdf') {
      // Handle PDF files
      const reader = new FileReader();
      reader.onload = async function(event) {
        try {
          const typedArray = new Uint8Array(event.target.result);
          // Initialize PDF.js
          const loadingTask = pdfjsLib.getDocument({data: typedArray});
          const pdf = await loadingTask.promise;
          
          let fullText = '';
          // Extract text from each page
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(' ');
            fullText += pageText + '\n';
          }
          resolve(fullText);
        } catch (error) {
          reject('Error extracting text from PDF: ' + error.message);
        }
      };
      reader.onerror = error => reject(error);
      reader.readAsArrayBuffer(file);
    } else {
      // Handle text files as before
      const reader = new FileReader();
      reader.onload = (event) => resolve(event.target.result);
      reader.onerror = (error) => reject(error);
      reader.readAsText(file);
    }
  });
}

function displayQuiz(quiz) {
  const questionsContainer = document.getElementById('questions');
  questionsContainer.innerHTML = '';
  quiz.questions.forEach((q, questionIndex) => {
    const questionDiv = document.createElement('div');
    questionDiv.className = 'question';
    questionDiv.innerHTML = `
            <h3>Question ${questionIndex + 1}</h3>
            <p>${q.question}</p>
            <div class="options">
                ${q.options.map((option, optionIndex) => `
                    <div class="option" onclick="selectOption(${questionIndex}, ${optionIndex}, this)">
                        ${option}
                    </div>
                `).join('')}
            </div>
            <div class="question-explanation">
                ${q.explanation}
            </div>
        `;
    questionsContainer.appendChild(questionDiv);
  });
  const returnBtn = document.querySelector('.return-btn');
  const quizSection = document.getElementById('quizSection');
  quizSection.insertBefore(returnBtn, quizSection.firstChild);
  document.getElementById('quizSection').style.display = 'block';
  document.getElementById('submitBtn').style.display = 'block';

  // Initialize KaTeX rendering
  renderMathInElement(document.getElementById('questions'), {
    delimiters: [
      {left: "\\(", right: "\\)", display: false},
      {left: "\\[", right: "\\]", display: true}
    ],
    throwOnError: false
  });
}

function selectOption(questionIndex, optionIndex, element) {
  if (element.classList.contains('disabled')) {
    return;
  }
  
  const questionOptions = element.parentElement.getElementsByClassName('option');
  Array.from(questionOptions).forEach(option => option.classList.remove('selected'));
  element.classList.add('selected');
  addButtonPulse(element);
  
  if (!currentQuiz.questions[questionIndex].userAnswer) {
    currentQuiz.questions[questionIndex].userAnswer = optionIndex;
  } else {
    currentQuiz.questions[questionIndex].userAnswer = optionIndex;
  }
}

function checkAnswers(event) {
  if (!currentQuiz) return;
  
  const submitBtn = event.target;
  addButtonPulse(submitBtn);
  
  let score = 0;
  const unanswered = [];
  currentQuiz.questions.forEach((q, index) => {
    if (q.userAnswer === undefined) {
      unanswered.push(index + 1);
    } else if (q.userAnswer === q.correctAnswer) {
      score++;
    }
  });
  if (unanswered.length > 0) {
    alert(`Please answer question(s): ${unanswered.join(', ')}`);
    return;
  }
  const resultDiv = document.getElementById('result');
  resultDiv.style.display = 'block';
  resultDiv.innerHTML = `
        <h2>Your Score: ${score}/${currentQuiz.questions.length}</h2>
        <p>Percentage: ${(score / currentQuiz.questions.length * 100).toFixed(1)}%</p>
    `;
  currentQuiz.questions.forEach((q, questionIndex) => {
    const questionDiv = document.querySelectorAll('.question')[questionIndex];
    const options = questionDiv.querySelectorAll('.option');
    const explanation = questionDiv.querySelector('.question-explanation');
    options.forEach((option, optionIndex) => {
      if (optionIndex === q.correctAnswer) {
        option.classList.add('correct');
      } else if (optionIndex === q.userAnswer && optionIndex !== q.correctAnswer) {
        option.classList.add('incorrect');
      }
    });
    explanation.style.display = 'block';
  });
  document.getElementById('submitBtn').style.display = 'none';
  const returnBtn = document.querySelector('.return-btn');
  const quizSection = document.getElementById('quizSection');
  returnBtn.remove();
  quizSection.appendChild(returnBtn);
  
  document.querySelectorAll('.option').forEach(option => {
    option.classList.add('disabled');
  });
}

function _returnToMenu() {
  document.querySelectorAll('.option').forEach(option => {
    option.classList.remove('correct', 'incorrect');
  });
  document.querySelectorAll('.question-explanation').forEach(exp => {
    exp.style.display = 'none';
  });
  document.getElementById('quizSection').style.display = 'none';
  document.querySelector('.input-section').style.display = 'block';
  document.getElementById('category').value = '';
  currentQuiz = null;
}

function showConfirmModal() {
  document.getElementById('confirmModal').style.display = 'block';
  document.body.style.overflow = 'hidden';
}

function hideConfirmModal(event) {
  const button = event.target;
  addButtonPulse(button);
  
  document.getElementById('confirmModal').style.display = 'none';
  document.body.style.overflow = 'auto';
}

function confirmReturn(event) {
  const button = event.target;
  addButtonPulse(button);
  
  hideConfirmModal(event);
  _returnToMenu();
}

function returnToMenu(event) {
  const button = event.target;
  addButtonPulse(button);
  
  const hasSubmitted = document.querySelector('.option.correct') !== null;
  
  if (hasSubmitted) {
    _returnToMenu();
  } else {
    showConfirmModal(); 
  }
}

function showCategoryModal() {
  document.getElementById('categoryModal').style.display = 'block';
  document.body.style.overflow = 'hidden';
}

function hideCategoryModal(event) {
  const button = event.target;
  addButtonPulse(button);
  
  document.getElementById('categoryModal').style.display = 'none';
  document.body.style.overflow = 'auto';
}

function downloadPDF(event) {
  const button = event.target;
  addButtonPulse(button);
  
  // Create a hidden iframe to generate and download the PDF
  const iframe = document.createElement('iframe');
  iframe.style.display = 'none';
  document.body.appendChild(iframe);
  
  // Clone the quiz section for PDF generation
  const quizSection = document.getElementById('quizSection').cloneNode(true);
  
  // Remove buttons that shouldn't be in the PDF
  const buttons = quizSection.querySelectorAll('button');
  buttons.forEach(button => button.remove());
  
  // Remove explanation sections
  const explanations = quizSection.querySelectorAll('.question-explanation');
  explanations.forEach(explanation => explanation.remove());
  
  // Create the HTML content for the PDF
  const html = `
    <html>
      <head>
        <title>Quiz PDF</title>
        <style>
          body { font-family: 'Arial', sans-serif; padding: 20px; }
          .question { margin-bottom: 20px; padding: 15px; border: 1px solid #e2e8f0; }
          h3 { color: #3b82f6; margin-bottom: 10px; }
          .options { margin-top: 10px; }
          .option { padding: 8px; margin-bottom: 8px; border: 1px solid #e2e8f0; }
        </style>
      </head>
      <body>
        <h1>Quiz</h1>
        ${quizSection.innerHTML}
      </body>
    </html>
  `;
  
  // Write the content to the iframe
  iframe.contentWindow.document.open();
  iframe.contentWindow.document.write(html);
  iframe.contentWindow.document.close();
  
  // Give the iframe time to render
  setTimeout(() => {
    // Use the browser's print to PDF functionality
    iframe.contentWindow.print();
    // Remove the iframe after printing
    setTimeout(() => document.body.removeChild(iframe), 1000);
  }, 500);
}

document.addEventListener('DOMContentLoaded', function() {
  const fileUpload = document.querySelector('.file-upload');
  const fileInput = document.getElementById('contextFile');
  const fileInfo = document.querySelector('.file-info span');
  const removeBtn = document.querySelector('.remove-btn');
  
  // Toggle dropdown
  document.querySelector('.file-upload-header').addEventListener('click', function() {
    fileUpload.classList.toggle('open');
  });

  fileInput.addEventListener('change', function() {
    if (this.files && this.files[0]) {
      const file = this.files[0];
      fileInfo.textContent = `Selected: ${file.name}`;
      removeBtn.classList.add('visible');
    } else {
      fileInfo.textContent = 'No file selected';
      removeBtn.classList.remove('visible');
    }
  });
  
  // Initialize KaTeX auto-render when document loads
  renderMathInElement(document.body, {
    delimiters: [
      {left: "\\(", right: "\\)", display: false},
      {left: "\\[", right: "\\]", display: true}
    ],
    throwOnError: false
  });
});

function triggerFileInput(event) {
  event.preventDefault();
  addButtonPulse(event.target);
  document.getElementById('contextFile').click();
}

function removeFile(event) {
  event.preventDefault();
  addButtonPulse(event.target);
  const fileInput = document.getElementById('contextFile');
  fileInput.value = '';
  document.querySelector('.file-info span').textContent = 'No file selected';
  event.target.classList.remove('visible');
}