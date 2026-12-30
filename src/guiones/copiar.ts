document.querySelectorAll<HTMLButtonElement>('[data-copiar]').forEach((boton) => {
  const textoOriginal = boton.textContent;
  boton.hidden = !navigator.clipboard;
  boton.addEventListener('click', async () => {
    await navigator.clipboard.writeText(boton.dataset.copiar!);
    boton.textContent = boton.dataset.textoCopiado!;
    setTimeout(() => { boton.textContent = textoOriginal; }, 2000);
  });
});
