/**
 * Onde abrir as listas (Dropdown, MultiSelect, DatePicker). O DS abre dentro do próprio campo
 * (`appendTo="self"`), e dentro do Accordion ou do painel de filtros com rolagem a lista fica
 * cortada. No navegador, as listas vão para o `body`; dentro de diálogos use `"self"`.
 */
export function overlayTarget(): 'self' | HTMLElement {
  return typeof document === 'undefined' ? 'self' : document.body;
}
