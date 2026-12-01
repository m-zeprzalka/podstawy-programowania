#include <iostream>
#include <string>
using namespace std;

class Smok
{
public:
    string imie;
    int glowy;
};   // po klamrze klasy stoi średnik

int main()
{
    Smok smok;
    smok.imie = "Wawel";
    smok.glowy = 3;
    cout << smok.imie << " ma " << smok.glowy << " głowy." << endl;
    return 0;
}
