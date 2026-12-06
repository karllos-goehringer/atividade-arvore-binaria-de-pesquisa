import { BinarySearchTree } from "./BinarySearchTree";
import { IComparable } from "./IComparable";

class Numero implements IComparable {
    constructor(public valor: number) {}

    equals(other: IComparable): boolean {
        return this.compareTo(other) === 0;
    }

    compareTo(other: IComparable): number {
        return this.valor - (other as Numero).valor;
    }

    toString(): string {
        return String(this.valor);
    }
}

const arvore = new BinarySearchTree<Numero>();
[50, 30, 70, 20, 40, 60, 80].forEach((v) => arvore.insert(new Numero(v)));

console.log("Raiz:", arvore.root?.toString());
console.log("Busca 60:", arvore.search(new Numero(60))?.toString() ?? "não encontrado");
console.log("Busca 99:", arvore.search(new Numero(99))?.toString() ?? "não encontrado");
console.log("Inserir 30 de novo:", arvore.insert(new Numero(30)));

console.log("Em ordem:", arvore.inOrderTraverse());
console.log("Pré-ordem:", arvore.preOrderTraverse());
console.log("Árvore vazia:", JSON.stringify(new BinarySearchTree<Numero>().inOrderTraverse()));
