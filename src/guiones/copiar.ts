export {};

document.querySelectorAll<HTMLButtonElement>('[data-copiar]').forEach((boton) => {
  const texto = boton.querySelector<HTMLElement>('[data-texto]')!;
  const textoOriginal = texto.textContent;
  boton.hidden = !navigator.clipboard;
  boton.addEventListener('click', async () => {
    await navigator.clipboard.writeText(boton.dataset.copiar!);
    texto.textContent = texto.dataset.textoCopiado!;
    boton.setAttribute('data-copiado', '');
    setTimeout(() => {
      texto.textContent = textoOriginal;
      boton.removeAttribute('data-copiado');
    }, 2000);
  });
});
