/**
 * NEXUS GLOBAL - FRANCHISE INQUIRY PORTAL LOGIC
 */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('franchiseForm');
  const submitBtn = document.getElementById('submitBtn');
  const btnText = submitBtn.querySelector('.btn-text');
  const btnLoader = submitBtn.querySelector('.btn-loader');
  
  const generalAlert = document.getElementById('generalAlert');
  const successScreen = document.getElementById('successScreen');
  const resetBtn = document.getElementById('resetBtn');
  
  // Receipt elements
  const receiptId = document.getElementById('receiptId');
  const receiptName = document.getElementById('receiptName');
  const receiptCity = document.getElementById('receiptCity');

  // Input elements
  const inputs = {
    name: document.getElementById('name'),
    email: document.getElementById('email'),
    phone: document.getElementById('phone'),
    city: document.getElementById('city'),
    investment: document.getElementById('investment'),
    message: document.getElementById('message')
  };

  // Error elements
  const errors = {
    name: document.getElementById('nameError'),
    email: document.getElementById('emailError'),
    phone: document.getElementById('phoneError'),
    city: document.getElementById('cityError'),
    investment: document.getElementById('investmentError'),
    message: document.getElementById('messageError')
  };

  // Determine API URL (Fallback to localhost if opened as local file or via a separate dev server port)
  const getApiUrl = () => {
    if (window.location.protocol === 'file:' || window.location.port !== '5000') {
      return 'http://localhost:5000/api/franchise';
    }
    return '/api/franchise';
  };

  // Form Validation RegEx
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^[+]?[0-9\s\-()]{10,20}$/;

  // Show error for a field
  const showError = (field, message) => {
    const group = inputs[field].closest('.form-group');
    group.classList.add('has-error');
    errors[field].textContent = message;
  };

  // Hide error for a field
  const clearError = (field) => {
    const group = inputs[field].closest('.form-group');
    group.classList.remove('has-error');
    errors[field].textContent = '';
  };

  // Clear all errors
  const clearAllErrors = () => {
    Object.keys(inputs).forEach(clearError);
    generalAlert.classList.add('hidden');
    generalAlert.textContent = '';
  };

  // Validation checking logic
  const validateForm = () => {
    let isValid = true;
    clearAllErrors();

    // Name validation
    const nameVal = inputs.name.value.trim();
    if (!nameVal) {
      showError('name', 'Full name is required');
      isValid = false;
    } else if (nameVal.length < 2 || nameVal.length > 100) {
      showError('name', 'Name must be between 2 and 100 characters');
      isValid = false;
    }

    // Email validation
    const emailVal = inputs.email.value.trim();
    if (!emailVal) {
      showError('email', 'Email address is required');
      isValid = false;
    } else if (!emailRegex.test(emailVal)) {
      showError('email', 'Please enter a valid email address');
      isValid = false;
    }

    // Phone validation
    const phoneVal = inputs.phone.value.trim();
    if (!phoneVal) {
      showError('phone', 'Phone number is required');
      isValid = false;
    } else if (!phoneRegex.test(phoneVal)) {
      showError('phone', 'Phone number must be between 10 and 20 digits');
      isValid = false;
    }

    // City validation
    const cityVal = inputs.city.value.trim();
    if (!cityVal) {
      showError('city', 'Target city & region are required');
      isValid = false;
    } else if (cityVal.length > 100) {
      showError('city', 'City name must not exceed 100 characters');
      isValid = false;
    }

    // Investment validation
    const investmentVal = inputs.investment.value;
    if (!investmentVal) {
      showError('investment', 'Please select your investment level');
      isValid = false;
    }

    // Message validation
    const messageVal = inputs.message.value.trim();
    if (messageVal.length > 1000) {
      showError('message', 'Message must not exceed 1000 characters');
      isValid = false;
    }

    return isValid;
  };

  // Setup real-time dynamic clear errors on typing
  Object.keys(inputs).forEach(key => {
    inputs[key].addEventListener('input', () => {
      clearError(key);
    });
    inputs[key].addEventListener('change', () => {
      clearError(key);
    });
  });

  // Handle Form Submission
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // 1. Client-Side validations
    if (!validateForm()) {
      // Focus first error element
      const firstError = document.querySelector('.form-group.has-error input, .form-group.has-error select, .form-group.has-error textarea');
      if (firstError) firstError.focus();
      return;
    }

    // 2. Set UI to Loading state
    submitBtn.disabled = true;
    btnText.classList.add('hidden');
    btnLoader.classList.remove('hidden');
    generalAlert.classList.add('hidden');

    const formData = {
      name: inputs.name.value.trim(),
      email: inputs.email.value.trim(),
      phone: inputs.phone.value.trim(),
      city: inputs.city.value.trim(),
      investment: inputs.investment.value,
      message: inputs.message.value.trim()
    };

    try {
      // 3. Dispatch API call
      const response = await fetch(getApiUrl(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      // Safely parse JSON or handle plain text/HTML errors
      const contentType = response.headers.get('content-type');
      let result = {};
      
      if (contentType && contentType.includes('application/json')) {
        result = await response.json();
      } else {
        throw new Error(`Server returned HTTP ${response.status}: ${response.statusText}. Please verify the Express backend is running on port 5000.`);
      }

      if (response.ok && result.success) {
        // 4. Successful submission
        receiptId.textContent = `#NEX-${result.data?.id || Math.floor(10000 + Math.random() * 90000)}`;
        receiptName.textContent = formData.name;
        receiptCity.textContent = formData.city;
        
        // Hide form and show success screen
        form.classList.add('hidden');
        successScreen.classList.remove('hidden');
        
        form.reset();
      } else {
        // 5. Backend Validation Failures
        if (response.status === 400 && result.errors) {
          result.errors.forEach(err => {
            // express-validator matches field via 'path' or 'param'
            const fieldName = err.path || err.param;
            if (inputs[fieldName]) {
              showError(fieldName, err.msg);
            }
          });
          
          // Focus first server validation error
          const firstError = document.querySelector('.form-group.has-error input, .form-group.has-error select, .form-group.has-error textarea');
          if (firstError) firstError.focus();
        } else {
          // General Server Errors
          throw new Error(result.message || 'An unexpected error occurred. Please try again.');
        }
      }
    } catch (error) {
      console.error('Submission Error:', error);
      generalAlert.textContent = error.message || 'Connecting to server failed. Please ensure the backend is running on port 5000.';
      generalAlert.classList.remove('hidden');
    } finally {
      // 6. Reset UI Loading State
      submitBtn.disabled = false;
      btnText.classList.remove('hidden');
      btnLoader.classList.add('hidden');
    }
  });

  // Handle Form Reset
  resetBtn.addEventListener('click', () => {
    successScreen.classList.add('hidden');
    form.classList.remove('hidden');
    clearAllErrors();
  });
});
