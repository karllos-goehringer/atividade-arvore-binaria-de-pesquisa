import { ArvoreDeContatos, criarAVL, NUMEROS_DE_EXEMPLO } from "./apoio/contatos";
import { desenharArvore } from "./apoio/desenho";
import { lerNumeros, toArray, toTree } from "./apoio/serializacao";
import { recuar, subtitulo, titulo } from "./apoio/terminal";

export function executarDemoUtilidade(): void {
    titulo("ONDE E POR QUE USAR O PRÉ-ORDEM");
    mostrarSerializacao();
}

function mostrarSerializacao(): void {
    const original = criarAVL(NUMEROS_DE_EXEMPLO);
    const emPreOrdem = toArray(original);
    const emEmOrdem = lerNumeros(original.inOrderTraverse());

    subtitulo("Salvar e recarregar sem perder o formato");
    console.log(`  Original (AVL, altura ${original.height})`);
    console.log(desenhar(original));

    recarregar("pré-ordem", emPreOrdem, original);
    console.log("  Cada nó vem depois do pai, então volta à mesma posição.");

    recarregar("em-ordem", emEmOrdem, original);
}

function recarregar(caminhamento: string, numeros: number[], original: ArvoreDeContatos): void {
    const copia = toTree(numeros);
    const mesmoFormato = copia.preOrderTraverse() === original.preOrderTraverse();

    console.log(`\n  Recarregada do ${caminhamento} (${numeros.join(" ")}) numa BST comum`);
    console.log(`  Mesmo formato: ${mesmoFormato ? "SIM" : "NÃO"} (altura ${copia.height})`);
    console.log(desenhar(copia));
}

function desenhar(arvore: ArvoreDeContatos): string {
    return recuar(desenharArvore(arvore.rootNode));
}
