/**
 * Tipos explícitos para imports de imagens processadas pelo bundler.
 *
 * O Next.js normalmente injeta esta declaração em `next-env.d.ts`, mas a
 * validação de tipos em ambientes limpos pode ocorrer antes dessa extensão
 * estar disponível. Manter o contrato aqui torna o starter independente da
 * ordem de geração dos artefatos do Next.
 */
declare module '*.png' {
  const content: {
    src: string;
    height: number;
    width: number;
    blurDataURL?: string;
    blurWidth?: number;
    blurHeight?: number;
  };

  export default content;
}
