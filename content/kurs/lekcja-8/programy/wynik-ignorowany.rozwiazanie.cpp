#include <iostream>
using namespace std;

int ulecz(int zycie)
{
    return zycie + 20;
}

int main()
{
    int zycie = 50;
    zycie = ulecz(zycie);   // zwrócony wynik trzeba gdzieś zapisać
    cout << "Życie po leczeniu: " << zycie << endl;
    return 0;
}
