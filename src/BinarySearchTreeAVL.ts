import { IComparable } from "./IComparable";
import { ReadonlyBinaryTreeNode } from "./ReadonlyBinaryTreeNode";

class BinaryTreeNode<T extends IComparable> {
    private static readonly LEAF_NODE_HEIGHT = 0;
    private static readonly INITIAL_SUBTREE_HEIGHT = 0;
    private static readonly NODE_HEIGHT_INCREMENT = 1;
    private static readonly EMPTY_SUBTREE_HEIGHT = -1;

    public element: T;
    public left: BinaryTreeNode<T> | null;
    public right: BinaryTreeNode<T> | null;

    constructor(element: T, left: BinaryTreeNode<T> | null = null, right: BinaryTreeNode<T> | null = null) {
        this.element = element;
        this.left = left;
        this.right = right;
    }

    public isLeaf(): boolean {
        return this.left == null && this.right == null;
    }

    public height(): number {
        if (this.isLeaf()) {
            return BinaryTreeNode.LEAF_NODE_HEIGHT;
        } else {
            let leftHeight = BinaryTreeNode.INITIAL_SUBTREE_HEIGHT;
            let rightHeight = BinaryTreeNode.INITIAL_SUBTREE_HEIGHT;
            if (this.left != null) {
                leftHeight = this.left.height();
            }
            if (this.right != null) {
                rightHeight = this.right.height();
            }

            return BinaryTreeNode.NODE_HEIGHT_INCREMENT + (leftHeight > rightHeight ? leftHeight : rightHeight);
        }
    }

    public balanceFactor(): number {
        const leftHeight = this.left == null ? BinaryTreeNode.EMPTY_SUBTREE_HEIGHT : this.left.height();
        const rightHeight = this.right == null ? BinaryTreeNode.EMPTY_SUBTREE_HEIGHT : this.right.height();
        return leftHeight - rightHeight;
    }
}

export class BinarySearchTreeAVL<T extends IComparable> {
    private static readonly COMPARE_EQUAL = 0;
    private static readonly EMPTY_TREE_COUNT = 0;
    private static readonly SINGLE_NODE_COUNT = 1;
    private static readonly EMPTY_NODE_HEIGHT = -1;
    private static readonly BALANCED_FACTOR = 0;
    private static readonly MAX_ALLOWED_BALANCE_FACTOR = 1;
    private static readonly MIN_ALLOWED_BALANCE_FACTOR = -1;

    private _root: BinaryTreeNode<T> | null;

    constructor(element?: T) {
        if (element == undefined) {
            this._root = null;
        } else {
            this._root = new BinaryTreeNode(element);
        }
    }

    public get root(): T | undefined {
        if (this._root == null) {
            return undefined;
        }
        return this._root.element;
    }

    public get rootNode(): ReadonlyBinaryTreeNode<T> | null {
        return this._root;
    }

    public get height(): number {
        return this.getHeight(this._root);
    }

    public insert(newElement: T): boolean {
        if (this.search(newElement) != null) {
            console.log("Elemento já existe na árvore.");
            return false;
        }
        this._root = this.insertNode(this._root, newElement);
        return true;
    }

    // Retorna a nova raiz da subárvore já balanceada após a inserção
    private insertNode(node: BinaryTreeNode<T> | null, newElement: T): BinaryTreeNode<T> {
        if (node == null) {
            return new BinaryTreeNode(newElement);
        }

        let comparation: number = node.element.compareTo(newElement);
        if (comparation > BinarySearchTreeAVL.COMPARE_EQUAL) { // Caso newElement < node.element
            node.left = this.insertNode(node.left, newElement);
        } else if (comparation < BinarySearchTreeAVL.COMPARE_EQUAL) { // Caso newElement > node.element
            node.right = this.insertNode(node.right, newElement);
        } else {
            return node;
        }

        return this.rebalance(node);
    }

    public search(searchedElement: T): T | null {
        return this.searchNode(this._root, searchedElement);
    }

    private searchNode(node: BinaryTreeNode<T> | null, searchedElement: T): T | null {
        if (node == null) {
            return null;
        } else {
            let comparation: number = node.element.compareTo(searchedElement);
            if (comparation == BinarySearchTreeAVL.COMPARE_EQUAL) { // Caso searchedElement == node.element
                return node.element;
            } else if (comparation > BinarySearchTreeAVL.COMPARE_EQUAL) { // Caso searchedElement < node.element
                return this.searchNode(node.left, searchedElement);
            } else { // Caso searchedElement > node.element
                return this.searchNode(node.right, searchedElement);
            }
        }
    }

    public get length(): number {
        return this.countNodes(this._root);
    }

    private countNodes(node: BinaryTreeNode<T> | null): number {
        if (node == null) {
            return BinarySearchTreeAVL.EMPTY_TREE_COUNT;
        }
        return BinarySearchTreeAVL.SINGLE_NODE_COUNT + this.countNodes(node.left) + this.countNodes(node.right);
    }

    public min(): T {
        if (this._root == null) {
            throw new Error("A árvore está vazia.");
        }
        let node: BinaryTreeNode<T> = this._root;
        while (node.left != null) { // O menor elemento é o nó mais à esquerda
            node = node.left;
        }
        return node.element;
    }

    public max(): T {
        if (this._root == null) {
            throw new Error("A árvore está vazia.");
        }
        let node: BinaryTreeNode<T> = this._root;
        while (node.right != null) { // O maior elemento é o nó mais à direita
            node = node.right;
        }
        return node.element;
    }

    public remove(element: T): T | null {
        let removedElement: T | null = this.search(element);
        if (removedElement == null) {
            return null;
        }
        this._root = this.removeNode(this._root, element);
        return removedElement;
    }

    // Retorna a nova raiz da subárvore já balanceada após a remoção
    private removeNode(node: BinaryTreeNode<T> | null, element: T): BinaryTreeNode<T> | null {
        if (node == null) {
            return null;
        }
        let comparation: number = node.element.compareTo(element);
        if (comparation > BinarySearchTreeAVL.COMPARE_EQUAL) { // Caso element < node.element
            node.left = this.removeNode(node.left, element);
        } else if (comparation < BinarySearchTreeAVL.COMPARE_EQUAL) { // Caso element > node.element
            node.right = this.removeNode(node.right, element);
        } else { // Caso element == node.element
            if (node.left == null) { // Folha ou apenas filho à direita
                return node.right;
            }
            if (node.right == null) { // Apenas filho à esquerda
                return node.left;
            }
            // Dois filhos: substitui pelo sucessor (menor elemento da subárvore direita)
            let successor: BinaryTreeNode<T> = node.right;
            while (successor.left != null) {
                successor = successor.left;
            }
            node.element = successor.element;
            node.right = this.removeNode(node.right, successor.element);
        }

        return this.rebalance(node);
    }

    // Nó vazio tem altura -1 para compatibilizar com BinaryTreeNode.height() (folha = 0)
    private getHeight(node: BinaryTreeNode<T> | null): number {
        return node == null ? BinarySearchTreeAVL.EMPTY_NODE_HEIGHT : node.height();
    }

    // Fator de balanceamento válido na AVL: -1, 0 ou 1
    private getBalanceFactor(node: BinaryTreeNode<T> | null): number {
        if (node == null) return BinarySearchTreeAVL.BALANCED_FACTOR;
        return this.getHeight(node.left) - this.getHeight(node.right);
    }

    // Rotação simples à direita (caso Esquerda-Esquerda: filho no extremo esquerdo)
    private rotateRight(node: BinaryTreeNode<T>): BinaryTreeNode<T> {
        if (node.left == null) return node;
        const newRoot = node.left;
        node.left = newRoot.right;
        newRoot.right = node;
        return newRoot;
    }

    // Rotação simples à esquerda (caso Direita-Direita: filho no extremo direito)
    private rotateLeft(node: BinaryTreeNode<T>): BinaryTreeNode<T> {
        if (node.right == null) return node;
        const newRoot = node.right;
        node.right = newRoot.left;
        newRoot.left = node;
        return newRoot;
    }

    // Rotação dupla Esquerda-Direita (filho interno à direita da subárvore esquerda)
    private rotateLeftRight(node: BinaryTreeNode<T>): BinaryTreeNode<T> {
        if (node.left != null) {
            node.left = this.rotateLeft(node.left);
        }
        return this.rotateRight(node);
    }

    // Rotação dupla Direita-Esquerda (filho interno à esquerda da subárvore direita)
    private rotateRightLeft(node: BinaryTreeNode<T>): BinaryTreeNode<T> {
        if (node.right != null) {
            node.right = this.rotateRight(node.right);
        }
        return this.rotateLeft(node);
    }

    // Verifica o fator (-1, 0, 1) e aplica a rotação necessária na volta da recursão
    private rebalance(node: BinaryTreeNode<T>): BinaryTreeNode<T> {
        const factorBalance = this.getBalanceFactor(node);

        // Pesada à esquerda (fator maior que +1)
        if (factorBalance > BinarySearchTreeAVL.MAX_ALLOWED_BALANCE_FACTOR) {
            if (this.getBalanceFactor(node.left) < BinarySearchTreeAVL.BALANCED_FACTOR) {
                return this.rotateLeftRight(node);
            }
            return this.rotateRight(node);
        }

        // Pesada à direita (fator menor que -1)
        if (factorBalance < BinarySearchTreeAVL.MIN_ALLOWED_BALANCE_FACTOR) {
            if (this.getBalanceFactor(node.right) > BinarySearchTreeAVL.BALANCED_FACTOR) {
                return this.rotateRightLeft(node);
            }
            return this.rotateLeft(node);
        }

        return node;
    }

    private inOrder(node: BinaryTreeNode<T> | null, result: T[]): void {
        if (node == null) return;
        this.inOrder(node.left, result);
        result.push(node.element);
        this.inOrder(node.right, result);
    }

    private preOrder(node: BinaryTreeNode<T> | null, result: T[]): void {
        if (node == null) return;
        result.push(node.element);
        this.preOrder(node.left, result);
        this.preOrder(node.right, result);
    }

    public inOrderTraverse(): string {
        const result: T[] = [];
        this.inOrder(this._root, result);
        return result.map(element => String(element)).join(" ");
    }

    public preOrderTraverse(): string {
        const result: T[] = [];
        this.preOrder(this._root, result);
        return result.map(element => String(element)).join(" ");
    }
}