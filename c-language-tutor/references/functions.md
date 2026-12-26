# 函数、文件和作用域

- 函数定义看返回类型、参数顺序和个数。int f(int a[15]) 的形参调整为 int *，长度另传，函数内 sizeof a 得指针大小。double 数组不能传给 double 标量形参。非 void 走到末尾又使用返回值是未定义行为（main 特例）。void 可用 return; 提前退出。

- C 按值传参。传 &k 给 int *out，用 *out=0 初始化，z[(*out)++]=v 写后增。out=NULL 只改变副本。s=t 不把动态数据复制给调用者；free(t) 后不再访问。要替换调用者指针可返回指针或传二级指针。形参已声明就不要在最外层重复声明。

- 自动局部量未初始化不可随意读。static 局部量只初始化一次，跨调用保留，重复测试要重置计数。文件作用域对象有静态存储期，static 使其内部链接。extern 可声明已有对象。包含 .c 后内容处于同一翻译单元，通常用头文件声明并分别编译。

- stdio.h 文件题先查运行工作目录、输入文件名与 fopen 结果。r 读取，w 会截断。独立代码用 if(in && out) 后 while(fscanf(in,"%d%d",&m,&n)==2) 处理完整记录，fprintf 按题目格式写，成功打开的流各 fclose 一次。仅测 !=EOF 遇格式不匹配可能死循环。主函数锁定时只报告风险。

## 文件读写的可恢复性

检查 fopen 成功再读。输出用独立文件，先成功打开输入再开输出，避免误截断输入。追加用 a；二进制用 rb/wb 并检查 fread/fwrite 的元素数。遇到读取失败区分 ferror、提前 EOF 和格式不符；写操作须查 fprintf 和 fclose 是否失败，即使一处失败也关闭其他已开流。不要用 while(!feof(in)) 预测下次读取。

例如在每次读取两个可表示的整数、允许跨行且 in 已打开时：

    int rc, m, n;
    while((rc=fscanf(in,"%d%d",&m,&n))==2)
    {
        /* 先核对 m、n 范围，再处理 */
    }
    if(ferror(in)) puts("read error");
    else if(rc!=EOF) puts("incomplete or invalid record");

若限定一行一条记录，用 fgets 加范围检查逐行解析。在线评测只交允许的代码，不能额外打印自检提示。
