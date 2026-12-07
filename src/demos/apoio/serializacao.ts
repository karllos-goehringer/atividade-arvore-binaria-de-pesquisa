import { BinarySearchTree } from "../../BinarySearchTree";
import { ArvoreDeContatos, ContatoDemo, criarBST } from "./contatos";

export function toArray(arvore: ArvoreDeContatos): number[] {
    return lerNumeros(arvore.preOrderTraverse());
}

export function toTree(numeros: readonly number[]): BinarySearchTree<ContatoDemo> {
    return criarBST(numeros);
}

export function lerNumeros(caminhamento: string): number[] {
    return caminhamento === "" ? [] : caminhamento.split(" ").map(Number);
}
