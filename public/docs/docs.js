for (const b of document.querySelectorAll('.copy')) {
  b.onclick = async () => {
    const code = b.parentElement.querySelector('code');
    try {
      await navigator.clipboard.writeText(code.textContent);
      b.textContent = 'Copied';
    } catch {
      getSelection().selectAllChildren(code);
      b.textContent = 'Selected';
    }
    setTimeout(() => (b.textContent = 'Copy'), 1600);
  };
}
