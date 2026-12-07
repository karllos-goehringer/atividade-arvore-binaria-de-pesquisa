import { Bench, Task } from "tinybench";
import { BinarySearchTree } from "../BinarySearchTree";
import { ArvoreDeContatos, ContatoDemo, criarAVL, criarBST } from "./apoio/contatos";
import { desenharArvore, rotuloComFator } from "./apoio/desenho";
import { lerNumeros } from "./apoio/serializacao";
import { recuar, subtitulo, titulo } from "./apoio/terminal";

const AMOSTRA = [50, 25, 10, 30, 60, 70, 80, 90, 100];
const TOLERANCIA = 1;

const TOTAL_CONTATOS = 150;
const METADE = TOTAL_CONTATOS / 2;
const TOTAL_REMOCOES = 50;
const CONTATOS_A_REMOVER = Array.from({ length: TOTAL_REMOCOES }, (_, indice) => new ContatoDemo(indice + 1));

const TEMPO_POR_ESTRATEGIA_MS = 1000;
const TEMPO_DE_AQUECIMENTO_MS = 500;
const MICROSSEGUNDOS_POR_MILISSEGUNDO = 1000;

const COLUNA_DA_MEDIANA = "Mediana (µs)";
const COLUNA_DO_TEMPO_RELATIVO = "Tempo relativo";

let caracteresLidos = 0;

interface Estrategia {
    nome: string;
    medir: () => void;
    preparar?: () => void;
}

interface Cenario {
    titulo: string;
    comoLer: string;
    estrategias: Estrategia[];
}

export async function executarDemoDesempenho(): Promise<void> {
    titulo("BALANCEAMENTO: balance() x balancePartial() x AVL");
    mostrarAmostraVisual();

    const cenarios = [
        leituraAposInsercoes(),
        cicloDeInsercoes(),
        leituraAposRemocoes(),
        cicloDeRemocoes(),
    ];

    await medir(cenarios[0]);

    for (const cenario of cenarios) {
        subtitulo(cenario.titulo);
        console.log(`  ${cenario.comoLer}`);
        mostrarTabela(await medir(cenario));
    }
}

function mostrarAmostraVisual(): void {
    const semBalancear = criarBST(AMOSTRA);
    const comBalance = criarBST(AMOSTRA);
    comBalance.balance();
    const comBalancePartial = criarBST(AMOSTRA);
    comBalancePartial.balancePartial(TOLERANCIA);
    const avl = criarAVL(AMOSTRA);
    const emOrdem = destacarOMeio(lerNumeros(semBalancear.inOrderTraverse()));

    subtitulo(`Inserindo ${AMOSTRA.join(" ")}`);
    mostrarArvore("1) BST sem balancear", semBalancear);
    mostrarArvore(`2) BST + balance(): o meio do em-ordem vira raiz (${emOrdem})`, comBalance);
    mostrarArvore(`3) BST + balancePartial(${TOLERANCIA}): reconstrói só as subárvores com |FB| > ${TOLERANCIA}`, comBalancePartial);
    mostrarArvore("4) AVL: rotaciona a cada insert", avl);
}

function mostrarArvore(nome: string, arvore: ArvoreDeContatos): void {
    console.log(`\n  ${nome}`);
    console.log(recuar(desenharArvore(arvore.rootNode, rotuloComFator)));
    console.log(`  altura ${arvore.height} | pré-ordem: ${arvore.preOrderTraverse()}`);
}

function destacarOMeio(numeros: number[]): string {
    const meio = Math.floor((numeros.length - 1) / 2);
    return numeros.map((numero, indice) => (indice === meio ? `[${numero}]` : String(numero))).join(" ");
}

function gerarOrdemBalanceada(inicio: number, fim: number): number[] {
    if (inicio > fim) {
        return [];
    }
    const meio = Math.floor((inicio + fim) / 2);
    return [meio, ...gerarOrdemBalanceada(inicio, meio - 1), ...gerarOrdemBalanceada(meio + 1, fim)];
}

function gerarMassaMista(): number[] {
    const direitaCrescente = Array.from({ length: TOTAL_CONTATOS - METADE }, (_, indice) => METADE + 1 + indice);
    return [METADE, ...gerarOrdemBalanceada(1, METADE - 1), ...direitaCrescente];
}

function gerarMassaBalanceada(): number[] {
    return gerarOrdemBalanceada(1, TOTAL_CONTATOS);
}

function leituraAposInsercoes(): Cenario {
    const massa = gerarMassaMista();
    return {
        titulo: `CENÁRIO 1A: pré-ordem após ${TOTAL_CONTATOS} inserções`,
        comoLer: "A BST balanceia na leitura; a AVL já pagou a cada insert.",
        estrategias: estrategiasDeLeitura(() => criarBST(massa), criarAVL(massa)),
    };
}

function cicloDeInsercoes(): Cenario {
    const massa = gerarMassaMista();
    return {
        titulo: `CENÁRIO 1B: ${TOTAL_CONTATOS} inserções + balanceamento + pré-ordem`,
        comoLer: "A BST insere direto e balanceia uma vez no fim; a AVL rotaciona a cada insert.",
        estrategias: [
            {
                nome: `BST: ${TOTAL_CONTATOS} inserções + balance() + preOrder`,
                medir: () => balancearELer(criarBST(massa)),
            },
            {
                nome: `BST: ${TOTAL_CONTATOS} inserções + balancePartial(${TOLERANCIA}) + preOrder`,
                medir: () => balancearEmParteELer(criarBST(massa)),
            },
            {
                nome: `AVL: ${TOTAL_CONTATOS} inserções (rebalanceando) + preOrder`,
                medir: () => ler(criarAVL(massa)),
            },
        ],
    };
}

function leituraAposRemocoes(): Cenario {
    const massa = gerarMassaBalanceada();
    return {
        titulo: `CENÁRIO 2A: pré-ordem após ${TOTAL_REMOCOES} remoções`,
        comoLer: "Igual ao 1A; a AVL já pagou a cada remove.",
        estrategias: estrategiasDeLeitura(() => removerOsPrimeiros(criarBST(massa)), removerOsPrimeiros(criarAVL(massa))),
    };
}

function cicloDeRemocoes(): Cenario {
    const massa = gerarMassaBalanceada();
    return {
        titulo: `CENÁRIO 2B: ${TOTAL_REMOCOES} remoções + balanceamento + pré-ordem`,
        comoLer: "A BST balanceia uma vez no fim; a AVL, a cada remove.",
        estrategias: [
            comArvoreNova(`BST: ${TOTAL_REMOCOES} remoções + balance() + preOrder`, () => criarBST(massa), (bst) =>
                balancearELer(removerOsPrimeiros(bst))
            ),
            comArvoreNova(`BST: ${TOTAL_REMOCOES} remoções + balancePartial(${TOLERANCIA}) + preOrder`, () => criarBST(massa), (bst) =>
                balancearEmParteELer(removerOsPrimeiros(bst))
            ),
            comArvoreNova(`AVL: ${TOTAL_REMOCOES} remoções (rebalanceando) + preOrder`, () => criarAVL(massa), (avl) =>
                ler(removerOsPrimeiros(avl))
            ),
        ],
    };
}

function estrategiasDeLeitura(criarBSTDesbalanceada: () => BinarySearchTree<ContatoDemo>, avl: ArvoreDeContatos): Estrategia[] {
    return [
        comArvoreNova("BST + balance() + preOrderTraverse()", criarBSTDesbalanceada, balancearELer),
        comArvoreNova(`BST + balancePartial(${TOLERANCIA}) + preOrderTraverse()`, criarBSTDesbalanceada, balancearEmParteELer),
        { nome: "AVL + apenas preOrderTraverse()", medir: () => ler(avl) },
    ];
}

function comArvoreNova<Arvore extends ArvoreDeContatos>(
    nome: string,
    criar: () => Arvore,
    medir: (arvore: Arvore) => void
): Estrategia {
    let arvore = criar();
    return {
        nome,
        preparar: () => {
            arvore = criar();
        },
        medir: () => medir(arvore),
    };
}

function balancearELer(bst: BinarySearchTree<ContatoDemo>): void {
    bst.balance();
    ler(bst);
}

function balancearEmParteELer(bst: BinarySearchTree<ContatoDemo>): void {
    bst.balancePartial(TOLERANCIA);
    ler(bst);
}

function ler(arvore: ArvoreDeContatos): void {
    caracteresLidos += arvore.preOrderTraverse().length;
}

function removerOsPrimeiros<Arvore extends ArvoreDeContatos>(arvore: Arvore): Arvore {
    for (const contato of CONTATOS_A_REMOVER) {
        arvore.remove(contato);
    }
    return arvore;
}

async function medir(cenario: Cenario): Promise<Bench> {
    const bench = new Bench({
        time: TEMPO_POR_ESTRATEGIA_MS,
        warmup: true,
        warmupTime: TEMPO_DE_AQUECIMENTO_MS,
        throws: true,
    });
    for (const estrategia of cenario.estrategias) {
        bench.add(estrategia.nome, estrategia.medir, { beforeEach: estrategia.preparar });
    }
    await bench.run();
    return bench;
}

function mostrarTabela(bench: Bench): void {
    const resultados = bench.tasks.map((tarefa) => ({ nome: tarefa.name, mediana: medianaEmMicrossegundos(tarefa) }));
    const maisRapida = Math.min(...resultados.map((resultado) => resultado.mediana));
    const larguraDoNome = Math.max(...resultados.map((resultado) => resultado.nome.length));

    console.log(`  ${"Estratégia".padEnd(larguraDoNome)}  ${COLUNA_DA_MEDIANA}  ${COLUNA_DO_TEMPO_RELATIVO}`);
    for (const { nome, mediana } of resultados) {
        const tempoRelativo = `${(mediana / maisRapida).toFixed(1)}x`;
        console.log(
            `  ${nome.padEnd(larguraDoNome)}` +
                `  ${mediana.toFixed(1).padStart(COLUNA_DA_MEDIANA.length)}` +
                `  ${tempoRelativo.padStart(COLUNA_DO_TEMPO_RELATIVO.length)}`
        );
    }
}

function medianaEmMicrossegundos(tarefa: Task): number {
    const resultado = tarefa.result;
    if (resultado.state !== "completed") {
        throw new Error(`A medição "${tarefa.name}" não terminou: ${resultado.state}`);
    }
    return resultado.latency.p50 * MICROSSEGUNDOS_POR_MILISSEGUNDO;
}