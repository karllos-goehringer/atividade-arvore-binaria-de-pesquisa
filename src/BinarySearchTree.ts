import { IComparable } from "./IComparable";
import { ReadonlyBinaryTreeNode } from "./ReadonlyBinaryTreeNode";

class BinaryTreeNode<T extends IComparable> {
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
            return 0;
        } else {
            let leftHeight = 0;
            let rightHeight = 0;
            if (this.left != null) {
                leftHeight = this.left.height();
            }
            if (this.right != null) {
                rightHeight = this.right.height();
            }

            return 1 + (leftHeight > rightHeight ? leftHeight : rightHeight);
        }
    }

    public balanceFactor(): number {
        const leftHeight = this.left == null ? -1 : this.left.height();
        const rightHeight = this.right == null ? -1 : this.right.height();
        return leftHeight - rightHeight;
    }
}

export class BinarySearchTree<T extends IComparable> {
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
        if (this._root == null) {
            this._root = new BinaryTreeNode(newElement);
            return true;
        } else {
            return this.insertNode(this._root, newElement);
        }
    }

    private insertNode(node: BinaryTreeNode<T>, newElement: T): boolean {
        let comparation: number = node.element.compareTo(newElement);
        if (comparation > 0) { //Caso newElement < node.element
            if (node.left == null) {
                node.left = new BinaryTreeNode(newElement);
            } else {
                return this.insertNode(node.left, newElement);
            }
        } else { //Caso newElement > node.element
            if (comparation != 0) {
                if (node.right == null) {
                    node.right = new BinaryTreeNode(newElement);
                } else {
                    return this.insertNode(node.right, newElement);
                }
            } else { //Caso newElement == node.element
                console.log("Elemento já existe na árvore.");
                return false;
            }
        }
        return true;
    }

    public search(searchedElement: T): T | null {
        return this.searchNode(this._root, searchedElement);
    }

    private searchNode(node: BinaryTreeNode<T> | null, searchedElement: T): T | null {
        if (node == null) {
            return null;
        } else {
            let comparation: number = node.element.compareTo(searchedElement);
            if (comparation == 0) { //Caso searchedElement == node.element
                return node.element;
            } else if (comparation > 0) { //Caso searchedElement < node.element
                return this.searchNode(node.left, searchedElement);
            } else { //Caso element > node.element
                return this.searchNode(node.right, searchedElement);
            }
        }
    }

    public get length(): number {
        return this.countNodes(this._root);
    }

    private countNodes(node: BinaryTreeNode<T> | null): number {
        if (node == null) {
            return 0;
        }
        return 1 + this.countNodes(node.left) + this.countNodes(node.right);
    }

    public min(): T {
        if (this._root == null) {
            throw new Error("A árvore está vazia.");
        }
        let node: BinaryTreeNode<T> = this._root;
        while (node.left != null) { //O menor elemento é o nó mais à esquerda
            node = node.left;
        }
        return node.element;
    }

    public max(): T {
        if (this._root == null) {
            throw new Error("A árvore está vazia.");
        }
        let node: BinaryTreeNode<T> = this._root;
        while (node.right != null) { //O maior elemento é o nó mais à direita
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

    //Retorna a nova raiz da subárvore após a remoção
    private removeNode(node: BinaryTreeNode<T> | null, element: T): BinaryTreeNode<T> | null {
        if (node == null) {
            return null;
        }
        let comparation: number = node.element.compareTo(element);
        if (comparation > 0) { //Caso element < node.element
            node.left = this.removeNode(node.left, element);
        } else if (comparation < 0) { //Caso element > node.element
            node.right = this.removeNode(node.right, element);
        } else { //Caso element == node.element
            if (node.left == null) { //Folha ou apenas filho à direita
                return node.right;
            }
            if (node.right == null) { //Apenas filho à esquerda
                return node.left;
            }
            //Dois filhos: substitui pelo sucessor (menor elemento da subárvore direita)
            let successor: BinaryTreeNode<T> = node.right;
            while (successor.left != null) {
                successor = successor.left;
            }
            node.element = successor.element;
            node.right = this.removeNode(node.right, successor.element);
        }
        return node;
    }

    // Em-ordem: esquerda -> nó -> direita
    private inOrder(node: BinaryTreeNode<T> | null, result: T[]): void {
        if (node == null) return;
        this.inOrder(node.left, result);
        result.push(node.element);
        this.inOrder(node.right, result);
    }

    // Pré-ordem: nó -> esquerda -> direita
    private preOrder(node: BinaryTreeNode<T> | null, result: T[]): void {
        if (node == null) return;
        result.push(node.element);
        this.preOrder(node.left, result);
        this.preOrder(node.right, result);
    }

    // Pós-ordem genérico: esquerda -> direita -> nó
    private postOrder(
        node: BinaryTreeNode<T> | null,
        visit: (node: BinaryTreeNode<T>) => BinaryTreeNode<T> | null
    ): BinaryTreeNode<T> | null {
        if (node == null) return null;
        node.left = this.postOrder(node.left, visit);
        node.right = this.postOrder(node.right, visit);
        return visit(node);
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

    public postOrderTraverse(): string {
        const result: string[] = [];
        this.postOrder(this._root, (node) => {
            result.push(String(node.element));
            return node;
        });
        return result.join(" ");
    }

    // Balanceamento em lote: extrai toda a árvore em-ordem e reconstrói recursivamente
    public balance(): void {
        this._root = this.rebuildSubtree(this._root);
    }

    // Balanceamento parcial: percorre em pós-ordem e reconstrói apenas subárvores desbalanceadas
    public balancePartial(tolerance: number = 1): void {
        const limit = tolerance < 1 ? 1 : tolerance;
        this._root = this.postOrder(this._root, (node) => {
            const balanceFactor = this.getBalanceFactor(node);
            if (Math.abs(balanceFactor) > limit) {
                return this.rebuildSubtree(node);
            }
            return node;
        });
    }

    private rebuildSubtree(node: BinaryTreeNode<T> | null): BinaryTreeNode<T> | null {
        if (node == null) return null;
        const elements: T[] = [];
        this.inOrder(node, elements);
        return this.buildBalanced(elements, 0, elements.length - 1);
    }

    private buildBalanced(
        elements: T[],
        start: number,
        end: number
    ): BinaryTreeNode<T> | null {
        if (start > end) return null;

        const mid = Math.floor((start + end) / 2);
        const newNode = new BinaryTreeNode<T>(elements[mid]);

        newNode.left = this.buildBalanced(elements, start, mid - 1);
        newNode.right = this.buildBalanced(elements, mid + 1, end);

        return newNode;
    }

    private getHeight(node: BinaryTreeNode<T> | null): number {
        return node == null ? -1 : node.height();
    }

    private getBalanceFactor(node: BinaryTreeNode<T>): number {
        return this.getHeight(node.left) - this.getHeight(node.right);
    }
}