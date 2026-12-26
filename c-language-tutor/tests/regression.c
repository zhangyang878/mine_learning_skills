/* Compile this file alone in C mode. The examples are included exactly once. */
#include <stdlib.h>
#include <stdio.h>
#include <limits.h>
#include <string.h>
#include <math.h>
static int fail_alloc;
static void *try_alloc(size_t n)
{
    return fail_alloc ? NULL : malloc(n);
}
#define malloc try_alloc
#define main run_examples
#include "../examples/patterns.c"
#undef main
#undef malloc
static int failures,checks;
#define TEST(e) do { ++checks; if(!(e)) {fprintf(stderr,"line %d failed: %s\n",__LINE__,#e); ++failures;} } while(0)

static void rotations(void)
{
    int n,k,i,v[11],r;
    for(n=0;n<=11;n++)
        for(k=-25;k<=25;k++)
        {
            for(i=0;i<n;i++) v[i]=i;
            rotate(v,n,k);
            if(n==0) continue;
            r=(k%n+n)%n;
            for(i=0;i<n;i++) TEST(v[(i+r)%n]==i);
        }
}
static void merges(void)
{
    int m,n,i,j,t,a[6],b[6],c[13],ref[12];
    for(m=0;m<=6;m++)
        for(n=0;n<=6;n++)
        {
            for(i=0;i<m;i++) ref[i]=a[i]=4-i;
            for(i=0;i<n;i++) ref[m+i]=b[i]=3-i;
            for(i=0;i<m+n;i++)
                for(j=i+1;j<m+n;j++)
                    if(ref[i]<ref[j])
                    {
                        t=ref[j];ref[j]=ref[i];ref[i]=t;
                    }
            for(i=0;i<=12;i++) c[i]=99;
            merge(a,b,c,m,n);
            for(i=0;i<m+n;i++) TEST(c[i]==ref[i]);
            TEST(c[m+n]==99);
        }
}
static void strings(void)
{
    char s[]="***",b[]="bAqA",u[4]="ab",poolbuf[5],t[5],e[]="";
    char f1[]="xx",f2[]="xx",*p[]={f1,"z",f2};
    size_t k=0;
    trim(s);TEST(s[0]==0);
    last(e);TEST(e[0]==0);
    last(b);TEST(!strcmp(b,"bqAA"));
    TEST(!append(u,3,'x') && !strcmp(u,"ab"));
    TEST(append(u,4,'x') && !strcmp(u,"abx"));
    TEST(!append(u,4,'\0'));
    combine("","ab",t);TEST(!strcmp(t,"ab"));
    combine("az","az",t);TEST(!strcmp(t,"aazz"));
    TEST(words("  ")==0 && words("b  a")==2);
    order(p,3);TEST(p[1]==f1 && p[2]==f2);
    TEST(pool(poolbuf,5,&k,"a")==poolbuf);
    TEST(pool(poolbuf,5,&k,"bb")==poolbuf+2);
    TEST(k==5 && pool(poolbuf,5,&k,"")==NULL && k==5);
}
static void data(void)
{
    int a[]={-2,0,2,0},t[5]={0},b[]={2,0},k=99;
    int r[]={100,1,100,1,0};
    Date d[]={{2001,1,1},{2000,12,31},{2000,1,2},{2000,1,1}};
    Point pt[]={{INT_MIN,1},{INT_MAX,0}};
    Node h={0,NULL},*p=&h,*next;
    double v;
    dates(d,4);TEST(d[0].d==1 && d[1].d==2 && d[2].m==12 && d[3].y==2001);
    TEST(nearest(pt,2,INT_MAX)==1);
    TEST(group(a,4,t)==0 && a[0]==-2 && a[1]==0 && a[2]==2 && a[3]==0);
    difference(a,b,t,4,2,&k);TEST(k==1 && t[0]==-2);
    TEST(insert(t,5,5,0,6)==5 && erase(t,5,5)==5);
    rank_ids(r,t,5);TEST(t[0]==0 && t[1]==2 && t[2]==1 && t[3]==3 && t[4]==4);
    v=series(40);
    TEST(fabs(series(3)-11.0/6)<1e-12 && fabs(v-2.3598856564712696)<1e-12);
    TEST(prime(97) && !prime(121) && !prime(-2));
    fail_alloc=1;
    TEST(!keep("x") && !push_prime(p,5) && !p->next);
    fail_alloc=0;
    for(k=2;k<=13;k++)
    {
        next=push_prime(p,k);
        if(!next){TEST(0);break;}
        p=next;
    }
    TEST(p->n==13);
    p=h.next;
    while(p){next=p->next;free(p);p=next;}
}
static void concepts(void)
{
    int x[3][2]={{2},{4},{6}},*q=x[0];
    Node a[3]={{5,NULL},{7,NULL},{9,NULL}},*p=a;
    union U { int i; char c; float f; } u={65},v;
    unsigned int value=0x12345678U;
    unsigned char bytes[sizeof value];
    size_t i;
    a[0].next=a+2;
    TEST(p->next->n==9 && p==a);
    TEST((++p)->n==7);
    TEST(p++->n==7);
    TEST(p==a+2 && ++p->n==10);
    TEST(q+1==&x[0][1] && x+1==&x[1] && x[1][0]==4);
    v=u;TEST(v.i==65 && (void *)&v==(void *)&v.f);
    memcpy(bytes,&value,sizeof value);
    printf("Observed CHAR_BIT=%d sizeof(int)=%zu bytes:",CHAR_BIT,sizeof(int));
    for(i=0;i<sizeof value;i++) printf(" %02X",(unsigned)bytes[i]);
    puts("");
}
int main(void)
{
    TEST(run_examples()==0);
    rotations();merges();strings();data();concepts();
    {
        int n,k,i,a[19],b[19];
        char full[2]={'a','b'};
        TEST(!append(full,sizeof full,'x'));
        TEST(!append(NULL,0,'x'));
        TEST(nearest(NULL,0,0)==-1);
        for(n=0;n<=19;n++)
            for(k=-40;k<=40;k++)
            {
                for(i=0;i<n;i++) a[i]=b[i]=i;
                rotate(a,n,k);
                rotate_fast(b,n,k);
                for(i=0;i<n;i++) TEST(a[i]==b[i]);
            }
    }
#ifdef EXTENDED
    {
        Item items[]={{134217728,134217726},{134217727,134217727}};
        double sum;
        TEST(goods(items,2,&sum)==1);
        TEST(goods(items,0,&sum)==-1 && sum==0);
    }
#endif
    printf("checks=%d failures=%d\n",checks,failures);
    return failures!=0;
}
