#include <iostream>
using namespace std;

int x = 1;

void pokaz()
{
    int x = 5;
    cout << x << " ";
}

int main()
{
    cout << x << " ";
    pokaz();
    cout << x << endl;
    return 0;
}
