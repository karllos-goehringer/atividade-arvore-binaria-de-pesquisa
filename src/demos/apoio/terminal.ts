const LARGURA_DA_TELA = 64;

export function titulo(texto: string): void {
    const linha = "=".repeat(LARGURA_DA_TELA);
    console.log(`\n${linha}\n ${texto}\n${linha}`);
}

export function subtitulo(texto: string): void {
    const tracos = "-".repeat(Math.max(0, LARGURA_DA_TELA - texto.length - 4));
    console.log(`\n-- ${texto} ${tracos}`);
}

export function recuar(texto: string, espacos = 4): string {
    const margem = " ".repeat(espacos);
    return texto
        .split("\n")
        .map((linha) => margem + linha)
        .join("\n");
}
