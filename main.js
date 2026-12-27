const ANSWER_STORAGE = [
  { key: 'login_answer_1', defaultValue: "Gazes" },
  { key: 'login_answer_2', defaultValue: "Judgement" },
  { key: 'login_answer_3', defaultValue: "Repent" },
  { key: 'login_answer_4', defaultValue: "Chains Of Others" },
];

const savedAnswers = ANSWER_STORAGE.map(({ key, defaultValue }) => {
  const savedAnswer = localStorage.getItem(key);
  if (savedAnswer !== null) {
    return savedAnswer;
  }

  localStorage.setItem(key, defaultValue);
  return defaultValue;
});

function showMessage(message, type = 'success') {
  // A Promise keeps the page from navigating until the user has read the message.
  return new Promise((resolve) => {
    const overlay = document.createElement('div'); // Dark background behind the dialog.
    const dialog = document.createElement('div'); // The visible message box.
    const title = document.createElement('h2'); // Dialog heading.
    const text = document.createElement('p'); // Dialog message.
    const button = document.createElement('button'); // Button that closes the dialog.

    overlay.className = 'message-overlay'; // Connect the overlay to the CSS styling.
    dialog.className = `message-dialog ${type}`; // Add success or error styling.
    dialog.setAttribute('role', 'dialog'); // Tell assistive technology this is a dialog.
    dialog.setAttribute('aria-modal', 'true'); // Tell screen readers the dialog is the active area.
    dialog.setAttribute('aria-labelledby', 'message-title'); // Connect the dialog to its heading.
    title.id = 'message-title'; // Provide the ID used by aria-labelledby above.
    title.textContent = type === 'success' ? 'All set' : 'Please check'; // Choose the heading.
    text.textContent = message; // Insert the message passed into this function.
    button.className = 'message-button'; // Connect the button to its CSS styling.
    button.type = 'button'; // Prevent this button from submitting a form.
    button.textContent = 'Continue'; // Label shown to the user.

    const close = () => {
      overlay.remove(); // Remove the dialog from the page.
      resolve(); // Let the waiting login code continue.
    };

    button.addEventListener('click', close); // Close when Continue is clicked.
    overlay.addEventListener('click', (event) => {
      if (event.target === overlay) {
        close(); // Also close when the dark background is clicked.
      }
    });
    dialog.append(title, text, button); // Put the heading, message, and button in the dialog.
    overlay.append(dialog); // Put the dialog inside its dark background.
    document.body.append(overlay); // Show the finished dialog on the page.
    button.focus(); // Put keyboard focus on the main action.

    if (type === 'success') {
      console.log(message); // Keep a success message available for debugging.
    }
  });
}

const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault(); // Stop the browser from refreshing the page.

    const enteredAnswers = ['Answer1', 'Answer2', 'Answer3', 'Answer4']
      .map((id) => document.getElementById(id).value.trim().toLowerCase());

    if (enteredAnswers.some((answer) => !answer)) {
      await showMessage('All answers must be spoken.', 'error');
      return;
    }

    const answersMatch = enteredAnswers.every(
      (answer, index) => answer === savedAnswers[index].trim().toLowerCase()
    );

    if (!answersMatch) {
      await showMessage('One or more answers are incorrect.', 'error');
      return;
    }

    localStorage.removeItem('musicTime'); // Start the music from the beginning.
    sessionStorage.setItem('start_music_after_login', 'true'); // Tell the next page to start music.
    await showMessage('Well done, strangers.'); // Wait for the user to close the dialog.
    window.location.href = 'soundtracks.html'; // Open the first canto.
  });
}
