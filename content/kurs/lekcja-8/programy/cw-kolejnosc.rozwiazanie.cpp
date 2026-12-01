#include <iostream>
using namespace std;

// Funkcja musi być zdefiniowana przed miejscem, w którym ją wołamy
void powitanie()
{
    cout << "Witaj w Krainie Kodu!" << endl;
}

int main()
{
    powitanie();
    cout << "Gra się zaczyna." << endl;
    return 0;
}
