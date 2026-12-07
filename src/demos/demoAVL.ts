import { BinarySearchTreeAVL } from "../BinarySearchTreeAVL";
import { ArvoreDeContatos, ContatoDemo, criarAVL, criarBST, NoDeContato, NUMEROS_DE_EXEMPLO } from "./apoio/contatos";
import { desenharArvore, rotuloComFator } from "./apoio/desenho";
import { explicarRotacao, nosDesbalanceados } from "./apoio/diagnosticoAVL";
import { toArray, toTree } from "./apoio/serializacao";
import { recuar, subtitulo, titulo } from "./apoio/terminal";

const NUMEROS_EM_ORDEM = [10, 20, 30, 40, 50, 60, 70];

const REMOCOES = [10, 30];

const LARGURA_DA_CELULA = 7;

type Operacao = (arvore: ArvoreDeContatos) => unknown;

export function executarDemoAVL(): void {
    titulo("AVL: fatores de balanceamento e rotações");
    mostrarOProblema();

    subtitulo(`Inserindo ${NUMEROS_DE_EXEMPLO.join(" ")} e removendo ${REMOCOES.join(" ")}: rotações`);
    const avl = criarAVL();
    for (const numero of NUMEROS_DE_EXEMPLO) {
        executarEMostrarRotacao(avl, `insert(${numero})`, (arvore) => arvore.insert(new ContatoDemo(numero)));
    }
    for (const numero of REMOCOES) {
        executarEMostrarRotacao(avl, `remove(${numero})`, (arvore) => arvore.remove(new ContatoDemo(numero)));
    }
}

function mostrarOProblema(): void {
    const comum = criarBST(NUMEROS_EM_ORDEM);
    const avl = criarAVL(NUMEROS_EM_ORDEM);

    subtitulo(`Inserindo ${NUMEROS_EM_ORDEM.join(" ")} em ordem`);
    console.log(`  BST comum (altura ${comum.height})`);
    console.log(recuar(desenharArvore(comum.rootNode)));
    console.log(`\n  AVL (altura ${avl.height})`);
    console.log(recuar(desenharArvore(avl.rootNode)));
}

function executarEMostrarRotacao(avl: BinarySearchTreeAVL<ContatoDemo>, descricao: string, operacao: Operacao): void {
    const semBalancear = toTree(toArray(avl));
    operacao(semBalancear);
    operacao(avl);

    const desbalanceados = nosDesbalanceados(semBalancear.rootNode);
    if (desbalanceados.length === 0) {
        return;
    }

    const [pivo, ...acimaDoPivo] = desbalanceados;
    console.log(`\n  ${descricao}`);
    console.log(desenhar(semBalancear.rootNode));
    console.log(`  ${explicarRotacao(pivo)}`);
    if (acimaDoPivo.length > 0) {
        const numeros = acimaDoPivo.map((no) => no.element.numero).join(", ");
        console.log(`  (|FB| > 1 também em ${numeros}: corrigido na volta da recursão)`);
    }
    console.log(desenhar(avl.rootNode));
}

function desenhar(raiz: NoDeContato | null): string {
    return recuar(desenharArvore(raiz, rotuloComFator, LARGURA_DA_CELULA));
}
