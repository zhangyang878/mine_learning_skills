/* Boundary and tracing exercises. Compile as C11. */
#include <stdio.h>
static int calls;
static int sum(int n) {
    ++calls;
    return n ? n + sum(n-1) : 0;
}
static void freq(int *c, const char *s) {
    int i;
    for(i=0;i<26;++i) c[i]=0;
    while(*s) { ++c[*s-'a']; ++s; }
}
static void clear(int *a, int n) {
    int i;
    for(i=0;i<n;++i) a[i]=0;
}
int main(void) {
    int c[26], a[]={2,5,9}, *p=a, m[][2]={{1,2},{3,4}};
    int (*row)[2]=m;
    freq(c,"aa");
    if(c[0]!=2) return 1;
    freq(c,"");
    if(c[0]!=0) return 2;
    if(*(p+1)!=5 || (*++row)[0]!=3) return 3;
    if(sum(3)!=6 || calls!=4) return 4;
    clear(a,0);
    if(a[0]!=2) return 5;
    clear(a,2);
    if(a[1]!=0 || a[2]!=9) return 6;
    puts("fill, pointer, recursion, bound and empty input OK");
    return 0;
}
