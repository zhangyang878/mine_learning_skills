# structures

- struct Item { char name[21]; int price,qty; }; 末尾要分号。struct Item x={"pen",2,4}, y=x; 同类型整体赋值复制内嵌数组。数组成员不可独立赋值。指针成员只复制地址，要明确所有权。结构体不能直接 == 比较。字符用单引号，字符串用双引号。指针用 p->price 或 (*p).price。

- typedef struct Node Node; struct Node { int n; Node *next; }; 别名不创建对象。Node head={0,NULL}; 哨兵不存有效值。遍历从 head.next 开始，p 非空才读 p->n。尾插从 &head 出发，while(p->next) p=p->next; 停在尾节点才能连接；循环体空的 for 最后分号有意义。

- p->next->n 沿链接读下一节点，并不改变 p。++p->n 修改成员，p->n++ 取旧值再改。只有同一数组内存在下一项时 (++p)->n 才可如此读，地址相邻和 next 指向不保证一致。可将 next 指向隔一项做反例。删除节点先保留后继再 free。
