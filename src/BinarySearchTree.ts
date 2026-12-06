import { IComparable } from "./IComparable";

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

    public get root(): T | undefined{
        if(this._root == null) {
            return undefined;
        }
        return this._root.element;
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
                this.insertNode(node.left, newElement);
            }
        } else { //Caso newElement > node.element
            if (comparation != 0) {
                if (node.right == null) {
                    node.right = new BinaryTreeNode(newElement);
                } else {
                    this.insertNode(node.right, newElement);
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
        } else{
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

    /*
     get length( ): number – retorna a quantidade de elementos da árvore
      min( ): T
      max( ): T
      remove (element: T): T | null
      inOrderTraverse( ): string – retorna uma string com os elementos da árvore em ordem crescente
      preOrderTraverse( ): string – retorna uma string com os elementos da árvore seguindo a ordem
     da raiz para as folhas, e da esquerda para a direita.
    */
}
