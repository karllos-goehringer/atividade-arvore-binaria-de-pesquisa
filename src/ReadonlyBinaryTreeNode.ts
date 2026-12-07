import { IComparable } from "./IComparable";

export interface ReadonlyBinaryTreeNode<T extends IComparable> {
    readonly element: T;
    readonly left: ReadonlyBinaryTreeNode<T> | null;
    readonly right: ReadonlyBinaryTreeNode<T> | null;
    height(): number;
    balanceFactor(): number;
}
