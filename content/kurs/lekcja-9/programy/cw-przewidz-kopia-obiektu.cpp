#include <iostream>
#include <string>
using namespace std;

class Bohater
{
public:
    string imie;
    int zycie;
};

int main()
{
    Bohater a;
    a.imie = "Aria";
    a.zycie = 10;

    Bohater b = a;
    b.zycie = 3;
    cout << a.zycie << " " << b.zycie << " " << b.imie << endl;
    return 0;
}
