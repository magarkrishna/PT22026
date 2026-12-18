// Submit the prediction form to the JSON API and update the result card.
(function () {
  "use strict";

  const form = document.getElementById("prediction-form");
  if (!form) return;

  const button = document.getElementById("predict-button");
  const priceValue = document.getElementById("price-value");
  const resultNote = document.getElementById("result-note");
  const resultDetails = document.getElementById("result-details");
  const fields = Array.from(form.querySelectorAll("input"));

  const currency = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });

  function clearErrors() {
    fields.forEach((field) => {
      field.classList.remove("invalid");
      field.removeAttribute("aria-invalid");
    });

    form.querySelectorAll(".field-error").forEach((error) => {
      error.textContent = "";
      error.hidden = true;
    });
  }

  function showErrors(errors) {
    Object.entries(errors).forEach(([name, message]) => {
      const error = document.getElementById("error-" + name);
      if (error) {
        error.textContent = message;
        error.hidden = false;
      }

      const field = form.elements[name];
      if (field) {
        field.classList.add("invalid");
        field.setAttribute("aria-invalid", "true");
      }
    });
  }

  function showPrediction(data) {
    priceValue.textContent = currency.format(data.prediction);
    resultNote.textContent = "Prediction generated from the details you entered.";

    const details = [
      ["Area", Number(data.input.area_sqft).toLocaleString("en-US") + " sq ft"],
      ["Bedrooms", data.input.bedrooms],
      ["Bathrooms", data.input.bathrooms],
      ["Age", data.input.age_years + " years"],
      ["Location score", data.input.location_score + " / 10"],
    ];

    resultDetails.replaceChildren();
    details.forEach(([label, value]) => {
      const item = document.createElement("div");
      const term = document.createElement("dt");
      const description = document.createElement("dd");
      term.textContent = label;
      description.textContent = value;
      item.append(term, description);
      resultDetails.append(item);
    });
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearErrors();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const payload = Object.fromEntries(new FormData(form).entries());

    button.disabled = true;
    button.textContent = "Predicting...";

    try {
      const response = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (!response.ok) {
        showErrors(data.errors || { model: "Prediction failed." });
        return;
      }

      showPrediction(data);
    } catch (error) {
      showErrors({ model: "Could not reach the prediction API. Is the server running?" });
    } finally {
      button.disabled = false;
      button.textContent = "Predict Price";
    }
  });
})();
