#include <iostream>
using namespace std;

void zaklecie()
{
    static int ile = 0;
    int raz = 0;
    ile++;
    raz++;
    cout << ile << raz << " ";
}

int main()
{
    zaklecie();
    zaklecie();
    zaklecie();
    cout << endl;
    return 0;
}
