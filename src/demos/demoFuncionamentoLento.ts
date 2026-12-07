import { criarAVL, NoDeContato, NUMEROS_DE_EXEMPLO } from "./apoio/contatos";
import { desenharArvore } from "./apoio/desenho";
import { recuar, subtitulo, titulo } from "./apoio/terminal";

const COLUNA_DOS_VISITADOS = 30;

export function executarDemoFuncionamentoLento(): void {
    titulo("PRÉ-ORDEM PASSO A PASSO: raiz -> esquerda -> direita");

    const avl = criarAVL(NUMEROS_DE_EXEMPLO);
    const raiz = avl.rootNode;
    console.log("");
    console.log(recuar(desenharArvore(raiz)));

    subtitulo("Caminhamento");
    const visitados: number[] = [];
    preOrderLento(raiz, 0, visitados);

    subtitulo("Resultado");
    console.log(`  passo a passo      : ${visitados.join(" ")}`);
    console.log(`  preOrderTraverse() : ${avl.preOrderTraverse()}`);
    console.log(`  inOrderTraverse()  : ${avl.inOrderTraverse()}`);
}

function preOrderLento(no: NoDeContato | null, nivel: number, visitados: number[]): void {
    if (no === null) {
        return;
    }
    const recuo = "  ".repeat(nivel);
    visitados.push(no.element.numero);

    const visita = `${recuo}[Nível ${nivel}] visita ${no.element.numero}`;
    console.log(`${visita.padEnd(COLUNA_DOS_VISITADOS)}visitados: ${visitados.join(" ")}`);
    preOrderLento(no.left, nivel + 1, visitados);
    preOrderLento(no.right, nivel + 1, visitados);
}
