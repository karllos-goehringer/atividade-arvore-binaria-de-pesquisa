import { NoDeContato } from "./contatos";

export type Rotulador = (no: NoDeContato) => string;

export const rotuloSimples: Rotulador = (no) => String(no.element.numero);

export const rotuloComFator: Rotulador = (no) => `${no.element.numero}(${comSinal(no.balanceFactor())})`;

export function comSinal(numero: number): string {
    return numero > 0 ? `+${numero}` : String(numero);
}

interface NoPosicionado {
    rotulo: string;
    nivel: number;
    coluna: number;
    esquerda: NoPosicionado | null;
    direita: NoPosicionado | null;
}

export function desenharArvore(raiz: NoDeContato | null, rotular: Rotulador = rotuloSimples, larguraMinima = 0): string {
    const arvore = posicionar(raiz, 0, rotular, { proximaColuna: 0 });
    if (arvore === null) {
        return "(árvore vazia)";
    }

    const nos = listar(arvore);
    const largura = Math.max(larguraMinima, ...nos.map((no) => no.rotulo.length + 1));
    const centro = (no: NoPosicionado): number => no.coluna * largura + Math.floor(largura / 2);
    const totalDeNiveis = Math.max(...nos.map((no) => no.nivel)) + 1;
    const tela = criarTela(2 * totalDeNiveis - 1, nos.length * largura);

    for (const no of nos) {
        const linha = 2 * no.nivel;
        escrever(tela, linha, centro(no) - Math.floor(no.rotulo.length / 2), no.rotulo);
        desenharGalhos(tela, linha + 1, centro(no), no.esquerda && centro(no.esquerda), no.direita && centro(no.direita));
    }
    return tela.map((linha) => linha.join("").trimEnd()).join("\n");
}

function posicionar(
    no: NoDeContato | null,
    nivel: number,
    rotular: Rotulador,
    contador: { proximaColuna: number }
): NoPosicionado | null {
    if (no === null) {
        return null;
    }
    const esquerda = posicionar(no.left, nivel + 1, rotular, contador);
    const coluna = contador.proximaColuna++;
    const direita = posicionar(no.right, nivel + 1, rotular, contador);
    return { rotulo: rotular(no), nivel, coluna, esquerda, direita };
}

function listar(no: NoPosicionado | null): NoPosicionado[] {
    return no === null ? [] : [no, ...listar(no.esquerda), ...listar(no.direita)];
}

function criarTela(linhas: number, colunas: number): string[][] {
    return Array.from({ length: linhas }, () => new Array<string>(colunas).fill(" "));
}

function escrever(tela: string[][], linha: number, coluna: number, texto: string): void {
    [...texto].forEach((caractere, indice) => {
        tela[linha][coluna + indice] = caractere;
    });
}

function desenharGalhos(tela: string[][], linha: number, pai: number, esquerda: number | null, direita: number | null): void {
    if (esquerda === null && direita === null) {
        return;
    }
    if (esquerda !== null) {
        escrever(tela, linha, esquerda, "┌" + "─".repeat(pai - esquerda - 1));
    }
    if (direita !== null) {
        escrever(tela, linha, pai + 1, "─".repeat(direita - pai - 1) + "┐");
    }
    escrever(tela, linha, pai, juncao(esquerda !== null, direita !== null));
}

function juncao(temEsquerda: boolean, temDireita: boolean): string {
    if (temEsquerda && temDireita) {
        return "┴";
    }
    return temEsquerda ? "┘" : "└";
}
