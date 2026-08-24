const emotionLabels = ['sadness', 'joy', 'love', 'anger', 'fear', 'surprise'];
const emotionEmojis = ['😢', '😊', '❤️', '😡', '😨', '😲'];

// Gradient colors for different emotions for dark mode
const emotionColors = {
  sadness: 'linear-gradient(135deg, #3b82f6, #60a5fa)',
  joy: 'linear-gradient(135deg, #10b981, #34d399)',
  love: 'linear-gradient(135deg, #ec4899, #f472b6)',
  anger: 'linear-gradient(135deg, #ef4444, #f87171)',
  fear: 'linear-gradient(135deg, #8b5cf6, #a855f7)',
  surprise: 'linear-gradient(135deg, #f59e0b, #fbbf24)'
};

const emotionGlowColors = {
  sadness: '#3b82f6',
  joy: '#10b981',
  love: '#ec4899',
  anger: '#ef4444',
  fear: '#8b5cf6',
  surprise: '#f59e0b'
};

const predictBtn = document.getElementById('predict-btn');
const btnText = document.querySelector('.btn-text');
const btnLoader = document.getElementById('btn-loader');
const textInput = document.getElementById('text-input');
const charCount = document.getElementById('char-count');

const resultsSection = document.getElementById('results-section');
const emotionDisplay = document.getElementById('emotion-display');
const emojiEl = document.getElementById('emoji');
const emojiWrapper = document.querySelector('.emoji-wrapper');
const predictedEmotionEl = document.getElementById('predicted-emotion');
const confidenceEl = document.getElementById('confidence');
const probabilityBarsEl = document.getElementById('probability-bars');

// Character counter
textInput.addEventListener('input', () => {
  const currentLength = textInput.value.length;
  charCount.textContent = `${currentLength} / 2000`;
});

predictBtn.addEventListener('click', async () => {
  const text = textInput.value.trim();
  if (!text) {
    // Shake animation for empty input
    textInput.style.animation = 'shake 0.5s ease-in-out';
    setTimeout(() => textInput.style.animation = '', 500);
    return;
  }

  setLoadingState(true);

  try {
    const response = await fetch('/predict', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ text })
    });

    if (!response.ok) {
      throw new Error('Analysis failed');
    }

    const data = await response.json();
    showResults(data);
  } catch (error) {
    console.error('Error:', error);
    alert('Failed to analyze emotion. Please try again.');
  } finally {
    setLoadingState(false);
  }
});

function setLoadingState(isLoading) {
  predictBtn.disabled = isLoading;
  if (isLoading) {
    btnText.style.display = 'none';
    btnLoader.style.display = 'block';
  } else {
    btnText.style.display = 'block';
    btnLoader.style.display = 'none';
  }
}

function showResults(data) {
  const predicted = data.predicted_emotion;
  const confidence = (data.confidence * 100).toFixed(1);
  const allProbabilities = data.all_probabilities;

  // Show section first so we can animate elements inside it
  resultsSection.style.display = 'block';

  // Update emotion display
  emojiEl.textContent = emotionEmojis[emotionLabels.indexOf(predicted)] || '🤔';
  predictedEmotionEl.textContent = predicted;
  predictedEmotionEl.style.background = emotionColors[predicted];
  predictedEmotionEl.style.webkitBackgroundClip = 'text';
  predictedEmotionEl.style.webkitTextFillColor = 'transparent';
  
  confidenceEl.textContent = `Confidence: ${confidence}%`;

  // Update glow color
  emotionDisplay.style.setProperty('--emotion-glow', emotionGlowColors[predicted] || 'transparent');

  // Animate emoji
  emojiWrapper.classList.remove('animate');
  void emojiWrapper.offsetWidth; // trigger reflow
  emojiWrapper.classList.add('animate');
  setTimeout(() => emojiWrapper.classList.remove('animate'), 400);

  // Update probability bars
  probabilityBarsEl.innerHTML = '';

  // Sort emotions by probability descending for better UX
  const sortedEmotions = [...emotionLabels].sort((a, b) => allProbabilities[b] - allProbabilities[a]);

  sortedEmotions.forEach((label, index) => {
    const prob = allProbabilities[label] * 100;
    const barPercentage = Math.max(prob, 0);

    const barHTML = `
      <div class="probability-bar-wrapper">
        <div class="bar-header">
          <span class="emotion-name">${label}</span>
          <span class="bar-value">${barPercentage.toFixed(1)}%</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="background: ${emotionColors[label]}; width: 0%;"></div>
        </div>
      </div>
    `;
    
    probabilityBarsEl.insertAdjacentHTML('beforeend', barHTML);
    
    // Trigger animation after a slight delay
    setTimeout(() => {
      const fills = probabilityBarsEl.querySelectorAll('.bar-fill');
      fills[index].style.width = `${barPercentage}%`;
    }, 50 + (index * 100));
  });

  // Scroll to results section on mobile
  if (window.innerWidth <= 768) {
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

// Add shake animation style dynamically
const style = document.createElement('style');
style.textContent = `
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
    20%, 40%, 60%, 80% { transform: translateX(5px); }
  }
`;
document.head.appendChild(style);