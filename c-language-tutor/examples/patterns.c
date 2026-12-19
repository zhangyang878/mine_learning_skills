#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <assert.h>

/* Caller supplies sufficient output storage. Counts and sums fit int.
   ASCII strings. Point, date and goods arrays have at least one item. */
double series(int n)
{
    int i,a=1,b=2,t;
    double sum=0;
    for(i=0;i<n;i++)
    {
        sum+=1.0/a;
        t=a+b;
        a=b;
        b=t;
    }
    return sum;
}
typedef struct { int price,qty; } Item;
int goods(const Item a[],int n,double *sum)
{
    int i,k=0;
    double best=-1,v;
    *sum=0;
    for(i=0;i<n;i++)
    {
        v=(double)a[i].price*a[i].qty;
        *sum+=v;
        if(i==0 || v>best)
        {
            best=v;
            k=i;
        }
    }
    return k;
}
typedef struct { int x,y; } Point;
int nearest(const Point a[],int n,int x0)
{
    int i,k=0;
    double d,best=0;
    for(i=0;i<n;i++)
    {
        d=(double)a[i].x-x0;
        if(d<0) d=-d;
        if(i==0 || d<best || (d==best && a[i].y>a[k].y))
        {
            k=i;
            best=d;
        }
    }
    return k;
}
typedef struct { int y,m,d; } Date;
void dates(Date a[],int n)
{
    int i,j,changed;
    Date x,y;
    for(i=0;i<n-1;i++)
    {
        changed=0;
        for(j=0;j<n-i-1;j++)
        {
            x=a[j];
            y=a[j+1];
            if(x.y>y.y || (x.y==y.y && (x.m>y.m || (x.m==y.m && x.d>y.d))))
            {
                a[j]=y;
                a[j+1]=x;
                changed=1;
            }
        }
        if(!changed) break;
    }
}
int pairs(const int a[],int n)
{
    int i,j,k=0;
    for(i=0;i<n;i++)
        for(j=i+1;j<n;j++)
            if(a[i]==a[j]) k++;
    return k;
}
/* seat is a permutation of 1..n; pos has n+1 slots */
void seats(const int seat[],int pos[],int n)
{
    int i;
    for(i=0;i<n;i++) pos[seat[i]]=i;
}
void difference(int *x,int *y,int *z,int n,int m,int *k)
{
    int i,j;
    *k=0;
    for(i=0;i<n;i++)
    {
        for(j=0;j<m;j++)
            if(*(x+i)==*(y+j)) break;
        if(j==m) *(z+(*k)++)=*(x+i);
    }
}
double group(int x[],int n,int tmp[])
{
    double avg=0;
    int i,k=0;
    if(n<=0) return 0;
    for(i=0;i<n;i++) avg+=x[i];
    avg/=n;
    for(i=0;i<n;i++) if(x[i]<avg) tmp[k++]=x[i];
    for(i=0;i<n;i++) if(x[i]>=avg) tmp[k++]=x[i];
    for(i=0;i<n;i++) x[i]=tmp[i];
    return avg;
}
void merge(int *a,int *b,int *c,int m,int n)
{
    int pa=0,pb=0,pc=0;
    while(pa<m && pb<n)
    {
        if(*(a+pa)>=*(b+pb)) *(c+pc++)=*(a+pa++);
        else *(c+pc++)=*(b+pb++);
    }
    while(pa<m) *(c+pc++)=*(a+pa++);
    while(pb<n) *(c+pc++)=*(b+pb++);
}
void combine(const char *a,const char *b,char *t)
{
    while(*a && *b)
    {
        if(*a<=*b) *t++=*a++;
        else *t++=*b++;
    }
    while(*a) *t++=*a++;
    while(*b) *t++=*b++;
    *t='\0';
}
void trim(char *s)
{
    char *p=s;
    while(*p=='*') p++;
    while(*p) *s++=*p++;
    *s='\0';
}
int append(char *s,size_t cap,char ch)
{
    size_t i=0;
    while(s[i] && s[i]!=ch) i++;
    if(s[i] || !ch || i+1>=cap) return 0;
    s[i]=ch;
    s[i+1]='\0';
    return 1;
}
int words(const char *p)
{
    int word=0,k=0;
    while(*p)
    {
        if(*p==' ') word=0;
        else if(!word)
        {
            word=1;
            k++;
        }
        p++;
    }
    return k;
}
void rotate(int x[],int n,int k)
{
    int i,t;
    if(n<=0) return;
    k%=n;
    if(k<0) k+=n;
    while(k--)
    {
        t=x[n-1];
        for(i=n-1;i>0;i--) x[i]=x[i-1];
        x[0]=t;
    }
}
void last(char *s)
{
    char *p=s,*min=s,t;
    if(!*s) return;
    while(*p)
    {
        if(*p<*min) min=p;
        p++;
    }
    t=*min;
    while(*(min+1))
    {
        *min=*(min+1);
        min++;
    }
    *min=t;
}
void order(char *ps[],int n)
{
    int i,j;
    char *temp;
    for(i=0;i<n-1;i++)
        for(j=0;j<n-i-1;j++)
            if(strcmp(ps[j],ps[j+1])<0)
            {
                temp=ps[j];
                ps[j]=ps[j+1];
                ps[j+1]=temp;
            }
}
int insert(int x[],int n,int cap,int pos,int v)
{
    int i;
    if(pos<0 || pos>n || n>=cap) return n;
    for(i=n;i>pos;i--) x[i]=x[i-1];
    x[pos]=v;
    return n+1;
}
int erase(int x[],int n,int pos)
{
    int i;
    if(pos<0 || pos>=n) return n;
    for(i=pos;i<n-1;i++) x[i]=x[i+1];
    return n-1;
}
char *keep(const char *s)
{
    size_t len=strlen(s)+1;
    char *p=malloc(len);
    if(p) memcpy(p,s,len);
    return p;
}
char *pool(char *base,size_t cap,size_t *used,const char *s)
{
    size_t len=strlen(s)+1;
    char *p;
    if(*used>cap || len>cap-*used) return NULL;
    p=base+*used;
    memcpy(p,s,len);
    *used+=len;
    return p;
}
int prime(int x)
{
    int j;
    if(x<2) return 0;
    for(j=2;j<=x/j;j++) if(x%j==0) return 0;
    return 1;
}
typedef struct Node { int n; struct Node *next; } Node;
Node *push_prime(Node *tail,int v)
{
    Node *p;
    if(!prime(v)) return tail;
    p=malloc(sizeof *p);
    if(!p) return NULL;
    p->n=v;
    p->next=NULL;
    tail->next=p;
    return p;
}
/* scores 0..100 */
void rank_ids(int score[],int id[],int n)
{
    int start[101]={0},i,k=0,t;
    for(i=0;i<n;i++) start[score[i]]++;
    for(i=100;i>=0;i--)
    {
        t=start[i];
        start[i]=k;
        k+=t;
    }
    for(i=0;i<n;i++) id[start[score[i]]++]=i;
}
int main(void)
{
    int a[6]={4,2,1},b[]={4,3},c[6],k,pos[4],s[]={1,3,2},r[]={0,100,0};
    char t[16]="***a*b*",u[4],*p,*ps[]={"c","d"};
    size_t used=0;
    Date d[]={{2020,2,1},{2020,1,3}};
    Item it[]={{2,3},{3,2}};
    Point pt[]={{-1,1},{1,2}};
    Node head={0,NULL},*tail;
    double total,v=series(20);
    assert(v>2.35973784655 && v<2.35973784665);
    assert(goods(it,2,&total)==0 && total==12);
    assert(nearest(pt,2,0)==1);
    dates(d,2);
    assert(d[0].m==1);
    seats(s,pos,3);
    assert(pos[3]==1 && pairs(r,3)==1);
    difference(a,b,c,3,2,&k);
    assert(k==2 && c[0]==2 && c[1]==1);
    merge(a,b,c,3,2);
    assert(c[0]==4 && c[1]==4 && c[2]==3 && c[4]==1);
    trim(t);
    assert(!strcmp(t,"a*b*"));
    assert(append(t,sizeof t,'x') && !append(t,sizeof t,'a'));
    assert(words("  a   bc ")==2 && words("")==0);
    combine("ac","bd",t);
    assert(!strcmp(t,"abcd"));
    last(t);
    assert(!strcmp(t,"bcda"));
    order(ps,2);
    assert(!strcmp(ps[0],"d"));
    rotate(a,3,4);
    assert(a[0]==1 && a[1]==4);
    assert(insert(a,3,6,1,8)==4 && a[1]==8);
    assert(erase(a,4,1)==3 && a[1]==4);
    v=group(a,3,c);
    assert(v>2 && a[1]==2 && a[2]==4);
    p=keep(t);
    assert(p && !strcmp(p,t));
    free(p);
    assert(pool(u,sizeof u,&used,"abc")==u && !pool(u,sizeof u,&used,""));
    assert(!prime(1) && !prime(49) && prime(2));
    tail=push_prime(&head,7);
    assert(tail && head.next==tail && tail->n==7);
    free(tail);
    rank_ids(r,c,3);
    assert(c[0]==1 && c[1]==0 && c[2]==2);
    puts("OK");
    return 0;
}
