import { BinarySearchTree } from "../../BinarySearchTree";
import { BinarySearchTreeAVL } from "../../BinarySearchTreeAVL";
import { Contato } from "../../Contato";
import { ReadonlyBinaryTreeNode } from "../../ReadonlyBinaryTreeNode";

export class ContatoDemo extends Contato {
    public readonly numero: number;

    constructor(numero: number) {
        super(`Contato ${numero}`, `9999-${numero}`, `contato${numero}@email.com`);
        this.numero = numero;
    }

    public override compareTo(outro: ContatoDemo): number {
        return this.numero - outro.numero;
    }

    public override toString(): string {
        return String(this.numero);
    }
}

export type ArvoreDeContatos = BinarySearchTree<ContatoDemo> | BinarySearchTreeAVL<ContatoDemo>;

export type NoDeContato = ReadonlyBinaryTreeNode<ContatoDemo>;

export function criarBST(numeros: readonly number[] = []): BinarySearchTree<ContatoDemo> {
    return popular(new BinarySearchTree<ContatoDemo>(), numeros);
}

export function criarAVL(numeros: readonly number[] = []): BinarySearchTreeAVL<ContatoDemo> {
    return popular(new BinarySearchTreeAVL<ContatoDemo>(), numeros);
}

function popular<Arvore extends ArvoreDeContatos>(arvore: Arvore, numeros: readonly number[]): Arvore {
    for (const numero of numeros) {
        arvore.insert(new ContatoDemo(numero));
    }
    return arvore;
}

export const NUMEROS_DE_EXEMPLO: readonly number[] = [50, 40, 30, 60, 70, 10, 20, 90, 80];
