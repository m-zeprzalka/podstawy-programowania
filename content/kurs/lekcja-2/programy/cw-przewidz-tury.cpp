#include <iostream>
using namespace std;

int main()
{
    int tura = 1;
    tura++;
    ++tura;
    int zapis = tura--;
    cout << tura << " " << zapis << endl;
    tura += 10;
    cout << tura << endl;
    return 0;
}
