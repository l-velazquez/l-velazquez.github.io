// Without this script the button simply opens the QR image.
const qr = document.querySelector("#qr");
document.querySelector("#show-qr").addEventListener("click", (event) => {
  event.preventDefault();
  qr.showModal();
});
