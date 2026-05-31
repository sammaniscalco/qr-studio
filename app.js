(function () {
  const form = document.querySelector("#qr-form");
  const qrMount = document.querySelector("#qr-code");
  const urlInput = document.querySelector("#url-input");
  const dotStyle = document.querySelector("#dot-style");
  const cornerStyle = document.querySelector("#corner-style");
  const errorLevel = document.querySelector("#error-level");
  const sizeInput = document.querySelector("#size-input");
  const marginInput = document.querySelector("#margin-input");
  const dotColor = document.querySelector("#dot-color");
  const cornerColor = document.querySelector("#corner-color");
  const bgColor = document.querySelector("#bg-color");
  const sizeReadout = document.querySelector("#size-readout");
  const marginReadout = document.querySelector("#margin-readout");
  const status = document.querySelector("#status");
  const downloadPng = document.querySelector("#download-png");
  const downloadSvg = document.querySelector("#download-svg");
  const presets = document.querySelectorAll(".preset");

  const presetValues = {
    classic: {
      dotStyle: "square",
      cornerStyle: "square",
      errorLevel: "M",
      dotColor: "#132238",
      cornerColor: "#132238",
      bgColor: "#ffffff"
    },
    midnight: {
      dotStyle: "rounded",
      cornerStyle: "extra-rounded",
      errorLevel: "Q",
      dotColor: "#e9f6f2",
      cornerColor: "#f0b429",
      bgColor: "#172033"
    },
    citrus: {
      dotStyle: "classy-rounded",
      cornerStyle: "extra-rounded",
      errorLevel: "Q",
      dotColor: "#0f8b8d",
      cornerColor: "#d95d39",
      bgColor: "#fff8e7"
    },
    mono: {
      dotStyle: "dots",
      cornerStyle: "dot",
      errorLevel: "H",
      dotColor: "#111111",
      cornerColor: "#111111",
      bgColor: "#f5f5f5"
    }
  };

  let qrCode;
  let lastValidUrl = urlInput.value;

  function normalizeUrl(value) {
    const trimmed = value.trim();
    if (!trimmed) {
      return "";
    }

    if (/^https?:\/\//i.test(trimmed)) {
      return trimmed;
    }

    return `https://${trimmed}`;
  }

  function isValidUrl(value) {
    if (/\s/.test(value)) {
      return false;
    }

    try {
      const parsed = new URL(value);
      return (parsed.protocol === "http:" || parsed.protocol === "https:") && parsed.hostname.length > 0;
    } catch (error) {
      return false;
    }
  }

  function buildOptions() {
    const size = Number(sizeInput.value);
    return {
      width: size,
      height: size,
      type: "svg",
      data: lastValidUrl,
      margin: Number(marginInput.value),
      qrOptions: {
        errorCorrectionLevel: errorLevel.value
      },
      dotsOptions: {
        color: dotColor.value,
        type: dotStyle.value
      },
      cornersSquareOptions: {
        color: cornerColor.value,
        type: cornerStyle.value
      },
      cornersDotOptions: {
        color: cornerColor.value,
        type: cornerStyle.value === "square" ? "square" : "dot"
      },
      backgroundOptions: {
        color: bgColor.value
      }
    };
  }

  function setStatus(message, ok) {
    status.textContent = message;
    status.classList.toggle("is-ok", ok);
  }

  function updateReadouts() {
    sizeReadout.textContent = `${sizeInput.value} px`;
    marginReadout.textContent = `${marginInput.value} margin`;
  }

  function refreshQr() {
    const candidate = normalizeUrl(urlInput.value);
    updateReadouts();

    if (!window.QRCodeStyling) {
      setStatus("QR engine is still loading. Try again in a moment.", false);
      return;
    }

    if (!isValidUrl(candidate)) {
      setStatus("Enter a valid http or https URL.", false);
      return;
    }

    lastValidUrl = candidate;
    const options = buildOptions();

    if (!qrCode) {
      qrMount.innerHTML = "";
      qrCode = new QRCodeStyling(options);
      qrCode.append(qrMount);
    } else {
      qrCode.update(options);
    }

    setStatus("Ready", true);
  }

  function applyPreset(name) {
    const preset = presetValues[name];
    if (!preset) {
      return;
    }

    dotStyle.value = preset.dotStyle;
    cornerStyle.value = preset.cornerStyle;
    errorLevel.value = preset.errorLevel;
    dotColor.value = preset.dotColor;
    cornerColor.value = preset.cornerColor;
    bgColor.value = preset.bgColor;

    presets.forEach((button) => {
      button.classList.toggle("is-active", button.dataset.preset === name);
    });

    refreshQr();
  }

  function download(extension) {
    refreshQr();
    if (!qrCode || !isValidUrl(lastValidUrl)) {
      return;
    }

    qrCode.download({
      name: "styled-qr-code",
      extension
    });
  }

  form.addEventListener("input", refreshQr);
  form.addEventListener("change", refreshQr);
  form.addEventListener("submit", (event) => event.preventDefault());

  presets.forEach((button) => {
    button.addEventListener("click", () => applyPreset(button.dataset.preset));
  });

  downloadPng.addEventListener("click", () => download("png"));
  downloadSvg.addEventListener("click", () => download("svg"));

  window.addEventListener("load", refreshQr);
})();
