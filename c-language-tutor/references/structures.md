# 结构体、别名和节点

- `struct T {int n;} a,b;` 同时定义类型和变量。分开写 `struct T {int n;}; struct T a;`。标签后者要带 struct。`struct {int n;} a,b;` 两个变量类型相同；分开写两条无标签结构定义则各引入不同类型，即使成员相同也不能直接相互赋值。

- `typedef struct {int n;} T;` 中 T 命名类型，`T a;` 才定义变量。新结构体类型来自 struct 定义，typedef 本身只起别名。`typedef int *P; P a,b;` 两个指针；宏 P 若展开为 int *，则 `int *a,b;` 中 b 是 int。`typedef int Row[3]; Row *p;` 是行指针。

- 已初始化的同类型结构体可赋给可修改的同类型变量。内嵌数组随整体复制，单个数组不能直接赋值。指针成员只复制地址，避免重复释放。同类型不意味着可直接 ==。用指定字段比较，含填充时 memcmp 不能代替值比较。

## 遇到箭头先逐层标类型

```c
typedef struct Node Node;
struct Node { int n; Node *next; };
Node a[3]={{2,NULL},{4,NULL},{6,NULL}};
Node *p=a;
a[0].next=&a[2];
```

以上片段放在函数中，需 stddef.h。每行独立恢复原状态。先区分结构体对象用点、指针用箭头，再判断作用对象。

|表达式|表达式值|语句结束后|
|---|---|---|
|p->next->n|6|p 仍在首项|
|(++p)->n|4|p 走到第二项|
|p++->n|2|按 (p++)->n 分组，p 到第二项|
|++p->n|3|按 ++(p->n) 分组，p 不动|
|p->n++|2|首项 n 变成 3|
|p->next.n|约束错误|next 是指针，应写 p->next->n 或 (*(p->next)).n|

链接与地址相邻没有必然联系。单独分配的节点不能靠 ++p 走到下一节点。带哨兵时从 head.next 读第一项；找尾节点用 `while(p->next) p=p->next;`，须先保证 p 有效。重复插入保留尾指针。分配成功后才改链接，删除时先保存后继并修复链，再释放动态节点；局部数组节点不可 free。
