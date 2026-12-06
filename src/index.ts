import { Bench } from "tinybench";
import { BinarySearchTree } from "./BinarySearchTree";
import { BinarySearchTreeAVL } from "./BinarySearchTreeAVL";
import { Contato } from "./Contato";

const TOTAL_CONTATOS = 150;
const METADE_ESQUERDA = 75;
const TOTAL_REMOCOES = 50;

// Evita eliminação de código morto (Dead Code Elimination) pelo otimizador V8
let sink = 0;

function criarContato(id: number): Contato {
    const sufixo = String(id).padStart(4, "0");
    return new Contato(`Contato ${sufixo}`, `9999-${sufixo}`, `contato${sufixo}@email.com`);
}

// Gera IDs em ordem que forma uma subárvore perfeitamente balanceada
function gerarOrdemBalanceada(inicio: number, fim: number, destino: number[]): void {
    if (inicio > fim) return;
    const meio = Math.floor((inicio + fim) / 2);
    destino.push(meio);
    gerarOrdemBalanceada(inicio, meio - 1, destino);
    gerarOrdemBalanceada(meio + 1, fim, destino);
}

// Massa 1 (Inserção): lado esquerdo nasce equilibrado e lado direito nasce degenerado
function gerarMassaMista(): Contato[] {
    const ids: number[] = [METADE_ESQUERDA]; // Raiz inicial no meio
    gerarOrdemBalanceada(1, METADE_ESQUERDA - 1, ids); // Esquerda balanceada
    for (let i = METADE_ESQUERDA + 1; i <= TOTAL_CONTATOS; i++) {
        ids.push(i); // Direita crescente (degenerada)
    }
    return ids.map(criarContato);
}

// Massa 2 (Remoção): árvore inicia balanceada e remove 50 nós concentrados no lado esquerdo
function gerarMassaBalanceada(): Contato[] {
    const ids: number[] = [];
    gerarOrdemBalanceada(1, TOTAL_CONTATOS, ids);
    return ids.map(criarContato);
}

function popularBST(contatos: Contato[]): BinarySearchTree<Contato> {
    const tree = new BinarySearchTree<Contato>();
    for (const c of contatos) tree.insert(c);
    return tree;
}

function popularAVL(contatos: Contato[]): BinarySearchTreeAVL<Contato> {
    const tree = new BinarySearchTreeAVL<Contato>();
    for (const c of contatos) tree.insert(c);
    return tree;
}

async function executarDemonstracao(): Promise<void> {
    // =========================================================================
    // 1. DEMONSTRAÇÃO VISUAL DO PRINT DO PRE-ORDER (AMOSTRA PEQUENA)
    // =========================================================================
    const amostra = [50, 25, 10, 30, 60, 70, 80, 90, 100].map(criarContato);

    const bstTotalDemo = popularBST(amostra);
    bstTotalDemo.balance();

    const bstParcialDemo = popularBST(amostra);
    bstParcialDemo.balancePartial(1);

    const avlDemo = popularAVL(amostra);

    console.log("=== COMPARATIVO VISUAL DO PRE-ORDER (9 CONTATOS) ===");
    console.log("BST + balance()        :", bstTotalDemo.preOrderTraverse());
    console.log("BST + balancePartial(1):", bstParcialDemo.preOrderTraverse());
    console.log("AVL (já balanceada)    :", avlDemo.preOrderTraverse());

    // =========================================================================
    // 2. BENCHMARK APÓS INSERÇÕES (LEITURA DO PRE-ORDER)
    // =========================================================================
    const massaInsercao = gerarMassaMista();
    const avlInserida = popularAVL(massaInsercao);
    let bstParaTotal = popularBST(massaInsercao);
    let bstParaParcial = popularBST(massaInsercao);

    const benchInsercaoLeitura = new Bench({ time: 500, warmup: true, warmupTime: 200 });

    benchInsercaoLeitura
        .add(
            "BST + balance() + preOrderTraverse()",
            () => {
                sink = bstParaTotal.balance() as unknown as number;
                sink = bstParaTotal.preOrderTraverse().length;
            },
            {
                beforeEach: () => {
                    bstParaTotal = popularBST(massaInsercao);
                },
            }
        )
        .add(
            "BST + balancePartial(1) + preOrderTraverse()",
            () => {
                bstParaParcial.balancePartial(1);
                sink = bstParaParcial.preOrderTraverse().length;
            },
            {
                beforeEach: () => {
                    bstParaParcial = popularBST(massaInsercao);
                },
            }
        )
        .add("AVL + apenas preOrderTraverse()", () => {
            sink = avlInserida.preOrderTraverse().length;
        });

    await benchInsercaoLeitura.run();
    console.log(`\n=== CENÁRIO 1A: CUSTO NO MOMENTO DO PRE-ORDER APÓS ${TOTAL_CONTATOS} INSERÇÕES ===`);
    console.table(benchInsercaoLeitura.table());

    // =========================================================================
    // 3. BENCHMARK APÓS INSERÇÕES + REMOÇÕES (APENAS EXECUÇÃO DO PRE-ORDER)
    // =========================================================================
    const massaBase = gerarMassaBalanceada();
    // Remove 50 nós do lado esquerdo para desbalancear a estrutura após remoções
    const contatosRemover: Contato[] = [];
    for (let i = 1; i <= TOTAL_REMOCOES; i++) {
        contatosRemover.push(criarContato(i));
    }

    function criarBSTAposRemocoes(): BinarySearchTree<Contato> {
        const tree = popularBST(massaBase);
        for (const c of contatosRemover) tree.remove(c);
        return tree;
    }

    const avlAposRemocoes = popularAVL(massaBase);
    for (const c of contatosRemover) avlAposRemocoes.remove(c);

    let bstRemTotal = criarBSTAposRemocoes();
    let bstRemParcial = criarBSTAposRemocoes();

    const benchRemocaoLeitura = new Bench({ time: 500, warmup: true, warmupTime: 200 });

    benchRemocaoLeitura
        .add(
            "BST (pós-remoções) + balance() + preOrderTraverse()",
            () => {
                bstRemTotal.balance();
                sink = bstRemTotal.preOrderTraverse().length;
            },
            {
                beforeEach: () => {
                    bstRemTotal = criarBSTAposRemocoes();
                },
            }
        )
        .add(
            "BST (pós-remoções) + balancePartial(1) + preOrderTraverse()",
            () => {
                bstRemParcial.balancePartial(1);
                sink = bstRemParcial.preOrderTraverse().length;
            },
            {
                beforeEach: () => {
                    bstRemParcial = criarBSTAposRemocoes();
                },
            }
        )
        .add("AVL (pós-remoções) + apenas preOrderTraverse()", () => {
            sink = avlAposRemocoes.preOrderTraverse().length;
        });

    await benchRemocaoLeitura.run();
    console.log(`\n=== CENÁRIO 2A: CUSTO DO PRE-ORDER APÓS ${TOTAL_REMOCOES} REMOÇÕES ===`);
    console.table(benchRemocaoLeitura.table());

    // =========================================================================
    // 4. BENCHMARK DO CUSTO DAS REMOÇÕES + PRE-ORDER (CONTA AS ROTAÇÕES DA AVL)
    // =========================================================================
    let bstCicloTotal = popularBST(massaBase);
    let bstCicloParcial = popularBST(massaBase);
    let avlCiclo = popularAVL(massaBase);

    const benchCicloRemocao = new Bench({ time: 500, warmup: true, warmupTime: 200 });

    benchCicloRemocao
        .add(
            `BST: ${TOTAL_REMOCOES} remoções + balance() + preOrder`,
            () => {
                for (const c of contatosRemover) bstCicloTotal.remove(c);
                bstCicloTotal.balance();
                sink = bstCicloTotal.preOrderTraverse().length;
            },
            {
                beforeEach: () => {
                    bstCicloTotal = popularBST(massaBase);
                },
            }
        )
        .add(
            `BST: ${TOTAL_REMOCOES} remoções + balancePartial(1) + preOrder`,
            () => {
                for (const c of contatosRemover) bstCicloParcial.remove(c);
                bstCicloParcial.balancePartial(1);
                sink = bstCicloParcial.preOrderTraverse().length;
            },
            {
                beforeEach: () => {
                    bstCicloParcial = popularBST(massaBase);
                },
            }
        )
        .add(
            `AVL: ${TOTAL_REMOCOES} remoções (rebalanceando) + preOrder`,
            () => {
                for (const c of contatosRemover) avlCiclo.remove(c);
                sink = avlCiclo.preOrderTraverse().length;
            },
            {
                beforeEach: () => {
                    avlCiclo = popularAVL(massaBase);
                },
            }
        );

    await benchCicloRemocao.run();
    console.log(`\n=== CENÁRIO 2B: CUSTO COMPLETO (${TOTAL_REMOCOES} REMOÇÕES + BALANCEAMENTO + PRE-ORDER) ===`);
    console.table(benchCicloRemocao.table());

    // Garante uso final do sink
    console.log("\nChecksum de verificação (tamanho da última string preOrder):", sink);
}

executarDemonstracao();