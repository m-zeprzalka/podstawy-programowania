#include <iostream>
using namespace std;

class Licznik
{
public:
    int n;

    Licznik(int start)
    {
        n = start;
    }

    void podwoj()
    {
        n *= 2;
    }
};

int main()
{
    Licznik a(3);
    Licznik b = a;
    a.podwoj();
    b.podwoj();
    b.podwoj();
    cout << a.n << " " << b.n << endl;
    return 0;
}
