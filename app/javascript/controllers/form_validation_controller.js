import { Controller } from "@hotwired/stimulus"

// Connects to data-controller="form-validation"
export default class extends Controller {
  connect() {
    console.log("✅ DRY Form Validation Controller connected.")
    this.inputs = Array.from(this.element.querySelectorAll("input[required]:not([type='hidden'])"))
    this.errorMessages = []

    this.inputs.forEach(input => {
      const errorDiv = document.createElement('div')
      errorDiv.classList.add('text-red-500', 'text-xs', 'mt-1', 'min-h-[1.25rem]')
      errorDiv.dataset.field = input.name
      input.parentElement.insertBefore(errorDiv, input.nextSibling)
      this.errorMessages.push(errorDiv)
    })
  }

  submit(event) {
    let formIsValid = true
    this.inputs.forEach(input => {
      if (!this.validateInput(input)) {
        formIsValid = false
      }
    })

    if (!formIsValid) {
      event.preventDefault()
    }
  }

  validateOnBlur(event) {
    this.validateInput(event.target)
  }

  validateInput(input) {
    const errorTarget = this.errorMessages.find(e => e.dataset.field === input.name)
    if (!errorTarget) return true

    let isValid = true
    this.clearError(input, errorTarget)

    if (input.required && input.value.trim() === "") {
      this.showError(input, errorTarget, `${this.fieldName(input)} can't be blank.`)
      isValid = false
    }

    if (input.type === "email" && input.value.trim() !== "" && !this.isValidEmail(input.value)) {
      this.showError(input, errorTarget, "Please enter a valid email address.")
      isValid = false
    }

    if (input.name === "user[password_confirmation]") {
      const passwordInput = this.inputs.find(i => i.name === "user[password]")
      if (passwordInput && input.value !== passwordInput.value) {
        this.showError(input, errorTarget, "Passwords do not match.")
        isValid = false
      }
    }
    
    return isValid
  }

  showError(input, errorTarget, message) {
    input.classList.remove("border-slate-600", "focus:border-cyan-500")
    input.classList.add("border-red-500", "focus:border-red-500")
    errorTarget.textContent = message
  }

  clearError(input, errorTarget) {
    input.classList.add("border-slate-600", "focus:border-cyan-500")
    input.classList.remove("border-red-500", "focus:border-red-500")
    errorTarget.textContent = ""
  }

  fieldName(input) {
    const label = this.element.querySelector(`label[for='${input.id}']`)
    // Get the label's text and remove the asterisk and any extra whitespace.
    return label ? label.textContent.replace('*', '').trim() : "Field"
  }

  isValidEmail(email) {
    return /^\S+@\S+\.\S+$/.test(email)
  }
}
